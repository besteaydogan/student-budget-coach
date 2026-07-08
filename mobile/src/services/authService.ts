type LoginWithEmailInput = {
  email: string;
  password: string;
};

type RegisterWithEmailInput = LoginWithEmailInput & {
  fullName: string;
};

type MockAuthResult = {
  userId: string;
};

function waitForMockAuth(): Promise<MockAuthResult> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ userId: "mock-user" });
    }, 450);
  });
}

export function loginWithEmail(
  _input: LoginWithEmailInput
): Promise<MockAuthResult> {
  return waitForMockAuth();
}

export function registerWithEmail(
  _input: RegisterWithEmailInput
): Promise<MockAuthResult> {
  return waitForMockAuth();
}

export function loginWithGoogle(): Promise<MockAuthResult> {
  return waitForMockAuth();
}
