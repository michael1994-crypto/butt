'use client';

import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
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
  const pathname = usePathname();

  const userDocRef = useMemoFirebase(
    () => (firestore && user?.uid ? doc(firestore, 'users', user.uid) : null),
    [firestore, user?.uid]
  );

  const { data: userProfile, isLoading: isProfileLoading } =
    useDoc<UserProfile>(userDocRef);

  useEffect(() => {
    // Wait until both user and profile loading are complete
    if (isUserLoading || (user && isProfileLoading)) {
      return;
    }

    // If no user is authenticated, redirect to the login page
    if (!user) {
      router.push('/login');
      return;
    }

    // If a user is authenticated but their profile doesn't exist yet (e.g., right after sign-up),
    // and they are not already heading to the subscription page, we don't need to do anything yet.
    // The `useDoc` hook will trigger a re-render when the profile is created.
    if (!userProfile) {
        // This state can happen briefly after sign up. We wait for the profile.
        return;
    }

    // If user has an unpaid subscription, redirect them to the subscribe page
    if (userProfile.subscriptionStatus === 'unpaid') {
      if (pathname !== '/subscribe') {
        router.push('/subscribe');
      }
      return;
    }

    // If user is paid and on a public/auth page, redirect them to the dashboard
    if (userProfile.subscriptionStatus === 'paid' && (pathname === '/login' || pathname === '/signup' || pathname === '/subscribe')) {
        router.push('/');
    }

  }, [user, isUserLoading, userProfile, isProfileLoading, router, pathname]);

  // Show a loading indicator while we verify the user's session and profile.
  if (isUserLoading || (user && isProfileLoading)) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4">Verifying access...</p>
      </div>
    );
  }

  // If the user is authenticated and has a paid subscription, render the protected content.
  // Also render if they are on the subscribe page with an unpaid status.
  if (user && userProfile && (userProfile.subscriptionStatus === 'paid' || (userProfile.subscriptionStatus === 'unpaid' && pathname === '/subscribe'))) {
    return <>{children}</>;
  }

  // Fallback loading/redirecting state
  return (
    <div className="flex h-dvh items-center justify-center">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="ml-4">Redirecting...</p>
    </div>
  );
}
