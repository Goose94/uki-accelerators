"use client";

import { XCircleIcon } from "@heroicons/react/16/solid";
import { FirebaseError } from "firebase/app";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { useLocalStorage } from "usehooks-ts";

import GenFlowLogo from "@/components/genflow-logo";
import { LoadingTile } from "@/components/loading-tile";
import { useRequestState } from "@/hooks";
import {
  isSignInWithEmailLink,
  signInWithEmailLink,
} from "@/lib/firebase/auth";

export default function SignIn() {
  const [storedEmail, setEmail] = useLocalStorage<string | null>(
    "signInEmail",
    null,
    { initializeWithValue: false },
  );
  const router = useRouter();

  const requestExecutedRef = useRef<boolean>(false);
  const [isLoading, setLoading] = useState(true);
  const { state, setError } = useRequestState<void, string>();

  const redirectToAppHome = useCallback(() => {
    return router.push("/");
  }, [router]);

  useEffect(() => {
    // let's prevent duplicate calls (which should only happen in dev mode)
    if (requestExecutedRef.current) {
      return;
    }

    const href = getOriginHref();

    // do not run on the server
    if (!href) {
      setError("invalid href");

      return;
    }

    // let's verify the auth method is email link
    if (!isSignInWithEmailLink(href)) {
      setError("invalid link");

      return;
    }

    const email = storedEmail;

    // let's get email used to get the link
    if (!email) {
      return;
    }

    void (async () => {
      requestExecutedRef.current = true;

      try {
        // sign in with link, and retrieve the ID Token
        await signInWithEmailLink(email, href);

        // let's clear the email from the storage
        setEmail(null);

        // redirect user to the home page
        await redirectToAppHome();
      } catch (e) {
        setLoading(false);
        console.error(e);
        if (e instanceof FirebaseError) {
          setError(e.code);
        }
      }
    })();
  }, [redirectToAppHome, setEmail, setError, storedEmail]);

  return (
    <div className="flex min-h-full flex-1 flex-col justify-center px-6 py-12 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <GenFlowLogo className="mx-auto w-24 h-24" />
      </div>

      {isLoading && <LoadingTile />}
      {!isLoading && state.success === false && (
        <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
          <div className="rounded-md bg-red-50 p-4 mt-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <XCircleIcon
                  className="h-5 w-5 text-red-400"
                  aria-hidden="true"
                />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Something went wrong
                </h3>
                {state.error && (
                  <div className="mt-2 text-sm text-red-700">
                    <p>{state.error}</p>
                  </div>
                )}
                <div className="mt-4">
                  <div className="-mx-2 -my-1.5 flex">
                    <Link
                      className="rounded-md bg-red-50 px-2 py-1.5 text-sm font-medium text-red-800 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-red-50"
                      href="/"
                    >
                      Go back
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getOriginHref() {
  if (!isBrowser()) {
    return;
  }

  return window.location.href;
}

function isBrowser() {
  return typeof window !== "undefined";
}
