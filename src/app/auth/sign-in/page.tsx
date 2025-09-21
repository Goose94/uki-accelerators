"use client";

import { CheckCircleIcon } from "@heroicons/react/20/solid";
import { logEvent } from "firebase/analytics";
import { type FormEventHandler, useCallback } from "react";
import { useLocalStorage } from "usehooks-ts";

import GenFlowLogo from "@/components/genflow-logo";
import { useRequestState } from "@/hooks";
import { signInWithEmail } from "@/lib/firebase/auth";
import { analytics } from "@/lib/firebase/clientApp";

export default function SignIn() {
  const [_storedEmail, setEmail] = useLocalStorage<string | null>(
    "signInEmail",
    null,
    { initializeWithValue: false },
  );
  const { state, setLoading, setData, setError } = useRequestState<void>();

  const onSubmit: FormEventHandler<HTMLFormElement> = useCallback(
    async (event) => {
      event.preventDefault();

      const target = event.currentTarget;
      const data = new FormData(target);
      const email = data.get("email") as string;

      setLoading(true);

      try {
        await signInWithEmail(email);
        if (analytics) {
          logEvent(analytics, "login");
        }
        setEmail(email);

        setData();
        ``;
      } catch (error) {
        setError(error);
      }
    },
    [setData, setEmail, setError, setLoading],
  );

  return (
    <div className="flex min-h-full flex-1 flex-col justify-center px-6 py-12 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <GenFlowLogo className="mx-auto w-24 h-24" />
        <h2 className="mt-10 text-center text-2xl font-bold leading-9 tracking-tight text-gray-900">
          Sign in to your account
        </h2>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
        <form className="space-y-6" onSubmit={onSubmit}>
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium leading-6 text-gray-900"
            >
              Email address
            </label>
            <div className="mt-2">
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="block w-full rounded-md border-0 pl-3 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="flex w-full justify-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Sign in
            </button>
          </div>
        </form>
        {state.success && (
          <div className="rounded-md bg-green-50 p-4 mt-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <CheckCircleIcon
                  className="h-5 w-5 text-green-400"
                  aria-hidden="true"
                />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-green-800">Success</h3>
                <div className="mt-2 text-sm text-green-700">
                  <p>Check your email for a link to sign in!</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
