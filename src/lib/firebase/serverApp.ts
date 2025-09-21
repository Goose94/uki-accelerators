// enforces that this code can only be called on the server
// https://nextjs.org/docs/app/building-your-application/rendering/composition-patterns#keeping-server-only-code-out-of-the-client-environment
import { initializeServerApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { connectStorageEmulator, getStorage } from "firebase/storage";
import { headers } from "next/headers";
import "server-only";

import { firebaseConfig } from "./config";

export async function getAuthenticatedAppForUser() {
  const idToken = (await headers()).get("Authorization")?.split("Bearer ")[1];

  const firebaseServerApp = initializeServerApp(
    firebaseConfig,
    idToken
      ? {
          authIdToken: idToken,
        }
      : {},
  );

  const auth = getAuth(firebaseServerApp);
  const db = getFirestore(firebaseServerApp);
  const storage = getStorage(firebaseServerApp);

  if (process.env.NEXT_PUBLIC_EMULATOR === "true") {
    connectAuthEmulator(auth, "http://127.0.0.1:9099");
    const currentHost =
      (db.toJSON() as { settings?: { host?: string } }).settings?.host ?? "";
    if (currentHost !== "localhost:8080") {
      connectFirestoreEmulator(db, "localhost", 8080);
    }
    connectStorageEmulator(storage, "localhost", 9199);
  }

  await auth.authStateReady();

  return { auth, db, storage, currentUser: auth.currentUser };
}
