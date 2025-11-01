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

    if (!user) {
      if (pathname !== '/login' && pathname !== '/signup') {
        router.push('/login');
      } else {
        setAuthStatus('finished');
      }
      return;
    }

    // User is authenticated. Now, check for their profile.
    if (!userProfile) {
      // This is a crucial moment. The user is logged in via Firebase Auth,
      // but their profile document doesn't exist in Firestore yet.
      // This happens right after a brand new sign-up (Email or Google).
      // We create the profile here.
      createUserProfile(firestore, user);
      
      // We stay in a "routing" or "loading" state, as the useDoc hook
      // will re-run and find the new profile, which will then trigger
      // the correct routing logic below.
      return; 
    }

    // After this point, user is authenticated AND has a profile.
    if (userProfile.subscriptionStatus === 'paid') {
      if (pathname === '/login' || pathname === '/signup' || pathname === '/subscribe') {
        router.push('/');
      } else {
        setAuthStatus('finished');
      }
      return;
    }

    if (userProfile.subscriptionStatus === 'unpaid') {
      const allowedUnpaidPaths = ['/subscribe', '/code'];
      if (!allowedUnpaidPaths.includes(pathname)) {
        router.push('/subscribe');
      } else {
        setAuthStatus('finished');
      }
      return;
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
