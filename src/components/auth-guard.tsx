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

const createUserProfile = async (firestore: any, user: User) => {
  if (!firestore || !user) return;
  const userRef = doc(firestore, 'users', user.uid);
  const userProfile: UserProfile = {
    id: user.uid,
    email: user.email || '',
    subscriptionStatus: 'unpaid',
  };
  try {
    await setDoc(userRef, userProfile, { merge: true });
  } catch(serverError) {
    const permissionError = new FirestorePermissionError({
      path: userRef.path,
      operation: 'write',
      requestResourceData: userProfile,
    });
    errorEmitter.emit('permission-error', permissionError);
  }
};

export function AuthGuard({ children }: AuthGuardProps) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const pathname = usePathname();
  const [isRouting, setIsRouting] = useState(true);

  const userDocRef = useMemoFirebase(
    () => (firestore && user?.uid ? doc(firestore, 'users', user.uid) : null),
    [firestore, user?.uid]
  );

  const { data: userProfile, isLoading: isProfileLoading } =
    useDoc<UserProfile>(userDocRef);

  useEffect(() => {
    const isAuthPage = pathname === '/login' || pathname === '/signup';
    const isPublicPage = isAuthPage || pathname === '/code';
    const isSubscribePage = pathname === '/subscribe';

    // Wait until both auth and profile loading are complete
    if (isUserLoading || (user && isProfileLoading)) {
      setIsRouting(true);
      return;
    }
    
    // CASE 1: User is not authenticated
    if (!user) {
      if (!isPublicPage) {
        router.push('/login');
      } else {
        setIsRouting(false);
      }
      return;
    }

    // After this, user IS authenticated.

    // CASE 2: New user, profile doesn't exist yet. Create it and wait.
    if (!userProfile) {
        createUserProfile(firestore, user);
        // We stay in a loading state. The useDoc hook will re-run once the profile is created.
        setIsRouting(true); 
        return; 
    }

    // After this, user profile IS available.

    // CASE 3: User is on an auth page (login/signup). Redirect them away.
    if (isAuthPage) {
      router.push('/');
      return;
    }

    // CASE 4: User is unpaid.
    if (userProfile.subscriptionStatus === 'unpaid') {
      if (!isSubscribePage && !isPublicPage) {
        router.push('/subscribe');
      } else {
        // They are on an allowed page for unpaid users.
        setIsRouting(false);
      }
      return;
    }

    // CASE 5: User is paid.
    if (userProfile.subscriptionStatus === 'paid') {
      // If they are on the subscribe page, send them to the dashboard.
      if (isSubscribePage) {
        router.push('/');
      } else {
        // They are on a valid page for a paid user.
        setIsRouting(false);
      }
      return;
    }

    // Fallback case
    setIsRouting(false);

  }, [user, isUserLoading, userProfile, isProfileLoading, router, pathname, firestore]);

  if (isRouting) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4">Verifying access...</p>
      </div>
    );
  }

  return <>{children}</>;
}
