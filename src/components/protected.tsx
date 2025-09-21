"use client";

import { useRouter } from "next/navigation";

import { useEffect } from "react";

import { useUser } from "@/context/user-context";
import { LoadingTile } from "./loading-tile";

export function Protected({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const user = useUser();

  const isLoading = user === undefined;
  const isSignedIn = Boolean(user);

  useEffect(() => {
    if (!isLoading && !isSignedIn) {
      router.push("/auth/sign-in");
    }
  }, [isLoading, isSignedIn, router]);

  if (isLoading) {
    return <LoadingTile />;
  }

  if (!isSignedIn) {
    return null;
  }

  return children;
}
