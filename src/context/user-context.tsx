"use client";

import type { User } from "firebase/auth";

import { useRouter } from "next/navigation";

import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useState } from "react";

import { onAuthStateChanged } from "@/lib/firebase/auth";

type UserContext = User | null | undefined;

export const UserContext = createContext<UserContext>(undefined);

export function useUser() {
  return useContext(UserContext);
}

export function UserProvider({
  initialUser,
  children,
}: {
  initialUser?: User | null;
  children: ReactNode;
}) {
  const user = useUserSession(initialUser);

  return <UserContext.Provider value={user}>{children}</UserContext.Provider>;
}

function useUserSession(initialUser?: User | null) {
  // The initialUser comes from the server via a server component
  const [user, setUser] = useState(initialUser);
  const router = useRouter();

  // Register the service worker that sends auth state back to server
  // The service worker is built with npm run build-service-worker
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      const serviceWorkerUrl = "/auth-service-worker.js";

      navigator.serviceWorker
        .register(serviceWorkerUrl)
        .then((registration) => console.log("scope is: ", registration.scope));
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged((authUser) => {
      setUser(authUser);
    });

    return () => unsubscribe();
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: router not required
  useEffect(() => {
    onAuthStateChanged((authUser) => {
      if (user === undefined) return;

      // refresh when user changed to ease testing
      if (user?.email !== authUser?.email) {
        router.refresh();
      }
    });
  }, [user]);

  return user;
}
