'use client';

import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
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
  const [isRouting, setIsRouting] = useState(true);

  const userDocRef = useMemoFirebase(
    () => (firestore && user?.uid ? doc(firestore, 'users', user.uid) : null),
    [firestore, user?.uid]
  );

  const { data: userProfile, isLoading: isProfileLoading } =
    useDoc<UserProfile>(userDocRef);

  useEffect(() => {
    const isAssetLoading = isUserLoading || (user && isProfileLoading);
    if (isAssetLoading) {
      setIsRouting(true); // Keep showing loading indicator while we check things
      return;
    }

    // If no user is authenticated, redirect to the login page
    if (!user) {
      router.push('/login');
      return;
    }
    
    // User is authenticated, now check profile
    if (!userProfile) {
        // This state can happen briefly after sign up. We wait for the profile.
        // It can also happen if profile creation fails.
        // For now, we wait, but a production app might have a timeout or error message here.
        setIsRouting(true);
        return;
    }

    // If user has an unpaid subscription, redirect them to the subscribe page
    if (userProfile.subscriptionStatus === 'unpaid') {
      if (pathname !== '/subscribe') {
        router.push('/subscribe');
      } else {
        setIsRouting(false); // We are on the correct page, stop routing
      }
      return;
    }

    // If user is paid...
    if (userProfile.subscriptionStatus === 'paid') {
       // and on a public/auth page, redirect them to the dashboard
      if (pathname === '/login' || pathname === '/signup' || pathname === '/subscribe') {
          router.push('/');
      } else {
        // otherwise, they are on a protected page and can see the content
        setIsRouting(false);
      }
      return;
    }

  }, [user, isUserLoading, userProfile, isProfileLoading, router, pathname]);

  const isLoading = isUserLoading || (user && isProfileLoading) || isRouting;

  if (isLoading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4">{isUserLoading || isProfileLoading ? 'Verifying access...' : 'Redirecting...'}</p>
      </div>
    );
  }
  
  // If we've finished routing checks and aren't loading, render the children
  return <>{children}</>;
}
