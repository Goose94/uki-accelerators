import {
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  ActionCodeSettings,
  Auth
} from "firebase/auth";

const getActionCodeSettings = (): ActionCodeSettings => {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  return {
    // URL you want to redirect back to. The domain must be in the authorized domains list
    url: `${baseUrl}/auth/verify-email`,
    // This must be true for email link sign-in
    handleCodeInApp: true,
    // Optional: for mobile app support
    iOS: {
      bundleId: 'com.uki-accelerators.ai-plays'
    },
    android: {
      packageName: 'com.uki-accelerators.ai-plays',
      installApp: false,
      minimumVersion: '12'
    }
  };
};

export async function sendEmailLink(auth: Auth, email: string): Promise<void> {
  const actionCodeSettings = getActionCodeSettings();

  try {
    await sendSignInLinkToEmail(auth, email, actionCodeSettings);
    // Save the email locally to complete sign-in on the same device
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('emailForSignIn', email);
    }
  } catch (error) {
    console.error('Error sending email link:', error);
    throw error;
  }
}

export function isEmailLinkSignIn(auth: Auth, url: string): boolean {
  if (typeof window === 'undefined') return false;
  return isSignInWithEmailLink(auth, url);
}

export async function completeEmailLinkSignIn(
  auth: Auth,
  email: string,
  emailLink: string
): Promise<any> {
  try {
    const result = await signInWithEmailLink(auth, email, emailLink);

    // Clear the saved email
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('emailForSignIn');
    }

    return result;
  } catch (error) {
    console.error('Error completing email link sign-in:', error);
    throw error;
  }
}

export function getSavedEmail(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem('emailForSignIn');
}

export function clearSavedEmail(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('emailForSignIn');
  }
}