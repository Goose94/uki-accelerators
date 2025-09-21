import {
  isSignInWithEmailLink as _isSignInWithEmailLink,
  onAuthStateChanged as _onAuthStateChanged,
  signInWithEmailLink as _signInWithEmailLink,
  signOut as _signOut,
  type NextOrObserver,
  sendSignInLinkToEmail,
  type User,
} from "firebase/auth";

import { auth } from "./clientApp";

export function onAuthStateChanged(cb: NextOrObserver<User>) {
  return _onAuthStateChanged(auth, cb);
}

const actionCodeSettings = {
  url: `${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/auth/link`,
  handleCodeInApp: true,
};

export async function isSignInWithEmailLink(href: string) {
  const result = _isSignInWithEmailLink(auth, href);
  return result;
}

export async function signOut() {
  try {
    return _signOut(auth);
  } catch (error) {
    console.error("Error signing out", error);
  }
}

export async function signInWithEmail(email: string) {
  try {
    await sendSignInLinkToEmail(auth, email, actionCodeSettings);
  } catch (error) {
    console.error("Error signing in", error);
  }
}

export async function signInWithEmailLink(email: string, href: string) {
  await _signInWithEmailLink(auth, email, href);
}
