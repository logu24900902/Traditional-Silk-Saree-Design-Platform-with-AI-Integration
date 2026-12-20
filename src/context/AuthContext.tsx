import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider, testFirestoreConnection } from '../lib/firebase';
import { isAuthorizedFounder, isPrimaryFounderIdentity } from '../utils/authPolicy';

export type AccountRole = 'customer' | 'weaver';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  accountRole: AccountRole;
  isFounder: boolean;
  isPrimaryFounder: boolean;
  authError: string | null;
  isSigningIn: boolean;
  signInWithGoogle: (intendedRole?: AccountRole) => Promise<boolean>;
  updateAccountRole: (role: AccountRole) => Promise<void>;
  logout: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [accountRole, setAccountRole] = useState<AccountRole>('customer');
  const [hasAdminDoc, setHasAdminDoc] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    void testFirestoreConnection();

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setHasAdminDoc(false);
        setAccountRole('customer');
        setAuthReady(true);
        return;
      }

      try {
        // Check delegated founder authorization document (self-read allowed by rules)
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setHasAdminDoc(adminSnap.exists());
      } catch {
        setHasAdminDoc(false);
      }

      try {
        const profileSnap = await getDoc(doc(db, 'users', nextUser.uid));
        if (profileSnap.exists()) {
          const data = profileSnap.data() as { accountRole?: string };
          setAccountRole(data.accountRole === 'weaver' ? 'weaver' : 'customer');
        }
      } catch {
        // profile may not exist yet
      }

      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  const ensureUserRecords = async (signedInUser: User, intendedRole: AccountRole) => {
    if (!signedInUser.email || !signedInUser.emailVerified) return;
    const profileRef = doc(db, 'users', signedInUser.uid);
    const snap = await getDoc(profileRef);
    const cleanName = (signedInUser.displayName || signedInUser.email.split('@')[0] || 'Patron').slice(0, 80);

    if (!snap.exists()) {
      await setDoc(profileRef, {
        userId: signedInUser.uid,
        displayName: cleanName,
        accountRole: intendedRole,
        city: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setAccountRole(intendedRole);
    }

    const privateRef = doc(db, 'users', signedInUser.uid, 'private', 'info');
    const privSnap = await getDoc(privateRef);
    if (!privSnap.exists()) {
      await setDoc(privateRef, {
        email: signedInUser.email,
        phone: '',
        shippingAddress: '',
        updatedAt: serverTimestamp(),
      });
    }
  };

  const signInWithGoogle = async (intendedRole: AccountRole = 'customer'): Promise<boolean> => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await ensureUserRecords(cred.user, intendedRole);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to complete sign-in.';
      if (message.includes('popup-closed-by-user')) {
        setAuthError('Sign-in window was closed before completing.');
      } else if (message.includes('popup-blocked')) {
        setAuthError('Popup was blocked by your browser. Allow popups for this site and retry.');
      } else {
        setAuthError(message);
      }
      return false;
    } finally {
      setIsSigningIn(false);
    }
  };

  const updateAccountRole = async (role: AccountRole) => {
    if (!user) return;
    const profileRef = doc(db, 'users', user.uid);
    const cleanName = (user.displayName || user.email?.split('@')[0] || 'Patron').slice(0, 80);
    const snap = await getDoc(profileRef);
    if (snap.exists()) {
      await setDoc(
        profileRef,
        {
          accountRole: role,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } else {
      await setDoc(profileRef, {
        userId: user.uid,
        displayName: cleanName,
        accountRole: role,
        city: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    setAccountRole(role);
  };

  const logout = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const identity = user
    ? { uid: user.uid, email: user.email, emailVerified: user.emailVerified }
    : null;

  const isPrimaryFounder = isPrimaryFounderIdentity(identity);
  const isFounder = isAuthorizedFounder(identity, hasAdminDoc);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        accountRole,
        isFounder,
        isPrimaryFounder,
        authError,
        isSigningIn,
        signInWithGoogle,
        updateAccountRole,
        logout,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
