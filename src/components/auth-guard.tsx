'use client';

import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { type ReactNode, useEffect } from 'react';
import { doc } from 'firebase/firestore';
import { UserProfile } from '@/lib/types';

interface AuthGuardProps {
  children: ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const userDocRef = useMemoFirebase(
    () => (user && firestore ? doc(firestore, 'users', user.uid) : null),
    [user, firestore]
  );

  const { data: userProfile, isLoading: isProfileLoading } =
    useDoc<UserProfile>(userDocRef);
    
  useEffect(() => {
    // Wait until loading is complete before checking auth state
    if (isUserLoading || (user && isProfileLoading)) {
      return;
    }

    // If no user, redirect to login
    if (!user) {
      router.push('/login');
      return;
    }
    
    // If user is present, but their profile shows 'unpaid' subscription, redirect to subscribe page
    if (userProfile && userProfile.subscriptionStatus === 'unpaid') {
      if (router.pathname !== '/subscribe') {
        router.push('/subscribe');
      }
      return;
    }
  }, [user, isUserLoading, userProfile, isProfileLoading, router]);

  // Show a loading indicator while we verify the user's session.
  if (isUserLoading || (user && isProfileLoading)) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4">Loading user session...</p>
      </div>
    );
  }
  
  // If we've finished loading and the user is authenticated and paid, render the children.
  if (user && userProfile?.subscriptionStatus === 'paid') {
    return <>{children}</>;
  }

  // If the logic above is still processing, this will be shown.
  // Or if the user is in a state that's mid-redirect.
  return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4">Verifying access...</p>
      </div>
    );
}
