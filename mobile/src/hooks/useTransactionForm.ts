import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { refreshAfterSave } from "../services/queryClient";
import type { ISODateString } from "../types/api";
import { getLocalDate } from "../utils/date";
import { getAmountError, parseAmount, toAmountInput } from "../utils/money";

/** The API refuses longer notes. */
export const NOTE_MAX_LENGTH = 280;

export type TransactionValues<TOption extends string> = {
  amount: number;
  date: ISODateString;
  note: string | null;
  option: TOption;
};

type TransactionFormErrors = {
  amount?: string;
  option?: string;
};

type TransactionFormConfig<TOption extends string> = {
  /** The record being edited; without it the form adds new records. */
  initial?: TransactionValues<TOption>;
  /** Called after an edit or a delete, when the lists are up to date. */
  onDone: () => void;
  /** Shown when neither a category nor an income type is chosen. */
  optionRequiredMessage: string;
  remove?: () => Promise<unknown>;
  resource: "expense" | "income";
  save: (values: TransactionValues<TOption>) => Promise<unknown>;
  savedMessage: string;
};

/** State shared by the expense and income forms. */
export function useTransactionForm<TOption extends string>({
  initial,
  onDone,
  optionRequiredMessage,
  remove,
  resource,
  save,
  savedMessage
}: TransactionFormConfig<TOption>) {
  const client = useQueryClient();
  const [amount, setAmount] = useState(
    initial ? toAmountInput(initial.amount) : ""
  );
  const [option, setOption] = useState<TOption | null>(initial?.option ?? null);
  const [date, setDate] = useState(() => initial?.date ?? getLocalDate());
  const [note, setNote] = useState(initial?.note ?? "");
  const [errors, setErrors] = useState<TransactionFormErrors>({});
  const mutation = useMutation({
    mutationFn: save,
    // An edit stays pending until the list behind the form shows it.
    onSuccess: () => {
      const refresh = refreshAfterSave(client, resource);
      return initial ? refresh : undefined;
    }
  });
  const removal = useMutation({
    mutationFn: async () => remove?.(),
    onSuccess: () => refreshAfterSave(client, resource)
  });
  // A second tap can arrive before React disables the button.
  const isBusy = useRef(false);

  function clearFeedback(field?: keyof TransactionFormErrors) {
    if (field) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }

    mutation.reset();
    removal.reset();
  }

  async function submit() {
    if (isBusy.current) {
      return;
    }

    const numericAmount = parseAmount(amount);
    const amountError = getAmountError(amount);

    if (amountError || numericAmount === null || !option) {
      clearFeedback();
      setErrors({
        amount: amountError ?? undefined,
        option: option ? undefined : optionRequiredMessage
      });
      return;
    }

    isBusy.current = true;
    removal.reset();

    try {
      await mutation.mutateAsync({
        amount: numericAmount,
        date,
        note: note.trim() || null,
        option
      });
    } catch {
      // mutation.error is shown and the typed values stay in the form.
      return;
    } finally {
      isBusy.current = false;
    }

    if (initial) {
      onDone();
      return;
    }

    setAmount("");
    setOption(null);
    setDate(getLocalDate());
    setNote("");
    setErrors({});
  }

  async function removeRecord() {
    if (isBusy.current) {
      return;
    }

    isBusy.current = true;
    mutation.reset();

    try {
      await removal.mutateAsync();
    } catch {
      return;
    } finally {
      isBusy.current = false;
    }

    onDone();
  }

  return {
    amount,
    changeAmount: (value: string) => {
      setAmount(value);
      clearFeedback("amount");
    },
    changeDate: (value: ISODateString) => {
      setDate(value);
      clearFeedback();
    },
    changeNote: (value: string) => {
      setNote(value);
      clearFeedback();
    },
    changeOption: (value: TOption) => {
      setOption(value);
      clearFeedback("option");
    },
    date,
    errorMessage: (mutation.error ?? removal.error)?.message ?? "",
    errors,
    isRemoving: removal.isPending,
    isSubmitting: mutation.isPending || removal.isPending,
    note,
    option,
    removeRecord,
    submit,
    successMessage: mutation.isSuccess ? savedMessage : ""
  };
}
