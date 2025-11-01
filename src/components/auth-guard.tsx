'use client';

import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { UserProfile } from '@/lib/types';
import { User } from 'firebase/auth';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface AuthGuardProps {
  children: ReactNode;
}

// Function to create or update the user profile.
// It's placed here to be accessible within the AuthGuard's logic.
const createUserProfile = (firestore: any, user: User) => {
  if (!firestore || !user) return;

  const userRef = doc(firestore, 'users', user.uid);
  const userProfile: UserProfile = {
    id: user.uid,
    email: user.email || '',
    subscriptionStatus: 'unpaid', // Always default to unpaid on creation/check
  };

  // Use setDoc with merge:true to create or update without overwriting existing fields
  // if the document already exists (e.g., a returning Google sign-in user).
  setDoc(userRef, userProfile, { merge: true }).catch(async (serverError) => {
    const permissionError = new FirestorePermissionError({
      path: userRef.path,
      operation: 'write', // Covers both create and update
      requestResourceData: userProfile,
    });
    errorEmitter.emit('permission-error', permissionError);
  });
};


export function AuthGuard({ children }: AuthGuardProps) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const pathname = usePathname();
  const [authStatus, setAuthStatus] = useState<'loading' | 'routing' | 'finished'>('loading');

  const userDocRef = useMemoFirebase(
    () => (firestore && user?.uid ? doc(firestore, 'users', user.uid) : null),
    [firestore, user?.uid]
  );

  const { data: userProfile, isLoading: isProfileLoading } =
    useDoc<UserProfile>(userDocRef);

  useEffect(() => {
    const isAssetLoading = isUserLoading || (user && isProfileLoading);
    if (isAssetLoading) {
      setAuthStatus('loading');
      return;
    }
    
    setAuthStatus('routing');

    // Rule 1: No user authenticated
    if (!user) {
      if (pathname !== '/login' && pathname !== '/signup') {
        router.push('/login');
      } else {
        setAuthStatus('finished');
      }
      return;
    }

    // After this point, user is authenticated via Firebase Auth.
    
    // Rule 2: User exists, but no Firestore profile yet (very brief state after signup)
    if (!userProfile) {
      // Create the profile. The hook will re-run and the logic will proceed
      // to the next rules once the profile is available.
      createUserProfile(firestore, user);
      return; 
    }

    // After this point, user is authenticated AND has a Firestore profile.

    const isPaid = userProfile.subscriptionStatus === 'paid';
    const isAuthPage = pathname === '/login' || pathname === '/signup';
    const isSubscribePage = pathname === '/subscribe';
    
    // Rule 3: User is paid
    if (isPaid) {
      if (isAuthPage || isSubscribePage) {
        router.push('/');
      } else {
        setAuthStatus('finished');
      }
      return;
    }

    // Rule 4: User is unpaid
    const allowedUnpaidPaths = ['/subscribe', '/code'];
    if (!allowedUnpaidPaths.includes(pathname)) {
      router.push('/subscribe');
    } else {
      setAuthStatus('finished');
    }
    
  }, [user, isUserLoading, userProfile, isProfileLoading, router, pathname, firestore]);

  const isLoading = authStatus === 'loading' || authStatus === 'routing';

  if (isLoading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4">{authStatus === 'loading' ? 'Verifying access...' : 'Finalizing setup...'}</p>
      </div>
    );
  }
  
  return <>{children}</>;
}
