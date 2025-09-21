"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect } from "react";

import { signOut } from "@/lib/firebase/auth";

export default function SignOut() {
  const router = useRouter();

  const redirectToAppHome = useCallback(() => {
    return router.push("/");
  }, [router]);

  useEffect(() => {
    void (async () => {
      try {
        await signOut();

        redirectToAppHome();
      } catch (e) {
        console.error(e);
      }
    })();
  }, [redirectToAppHome]);

  return null;
}
