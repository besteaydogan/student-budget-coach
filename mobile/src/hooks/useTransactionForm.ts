import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { refreshAfterSave } from "../services/queryClient";
import type { ISODateString } from "../types/api";
import { getLocalDate } from "../utils/date";
import { getAmountError, parseAmount } from "../utils/money";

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
  /** Shown when neither a category nor an income type is chosen. */
  optionRequiredMessage: string;
  resource: "expense" | "income";
  save: (values: TransactionValues<TOption>) => Promise<unknown>;
  savedMessage: string;
};

/** State shared by the expense and income forms. */
export function useTransactionForm<TOption extends string>({
  optionRequiredMessage,
  resource,
  save,
  savedMessage
}: TransactionFormConfig<TOption>) {
  const client = useQueryClient();
  const [amount, setAmount] = useState("");
  const [option, setOption] = useState<TOption | null>(null);
  const [date, setDate] = useState(() => getLocalDate());
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<TransactionFormErrors>({});
  const mutation = useMutation({ mutationFn: save });
  // A second tap can arrive before React disables the button.
  const isSaving = useRef(false);

  function clearFeedback(field?: keyof TransactionFormErrors) {
    if (field) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }

    mutation.reset();
  }

  async function submit() {
    if (isSaving.current) {
      return;
    }

    const numericAmount = parseAmount(amount);
    const amountError = getAmountError(amount);

    if (amountError || numericAmount === null || !option) {
      mutation.reset();
      setErrors({
        amount: amountError ?? undefined,
        option: option ? undefined : optionRequiredMessage
      });
      return;
    }

    isSaving.current = true;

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
      isSaving.current = false;
    }

    void refreshAfterSave(client, resource);
    setAmount("");
    setOption(null);
    setDate(getLocalDate());
    setNote("");
    setErrors({});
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
    errorMessage: mutation.error?.message ?? "",
    errors,
    isSubmitting: mutation.isPending,
    note,
    option,
    submit,
    successMessage: mutation.isSuccess ? savedMessage : ""
  };
}
