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
  // Start with a loading state that reflects the initial checks
  const [authStatus, setAuthStatus] = useState<'loading' | 'routing' | 'finished'>('loading');

  const userDocRef = useMemoFirebase(
    () => (firestore && user?.uid ? doc(firestore, 'users', user.uid) : null),
    [firestore, user?.uid]
  );

  const { data: userProfile, isLoading: isProfileLoading } =
    useDoc<UserProfile>(userDocRef);

  useEffect(() => {
    // Primary loading check: Wait for user and profile data to be resolved.
    const isAssetLoading = isUserLoading || (user && isProfileLoading);
    if (isAssetLoading) {
      setAuthStatus('loading');
      return;
    }

    setAuthStatus('routing'); // Assets are loaded, now determine routing.

    // Scenario 1: No user is authenticated.
    if (!user) {
      if (pathname !== '/login' && pathname !== '/signup') {
        router.push('/login');
      } else {
        setAuthStatus('finished'); // Already on a public auth page.
      }
      return;
    }

    // After this point, user is authenticated.

    // Scenario 2: User exists, but profile document is not found (e.g., failed creation).
    // Let's keep them on the page but a production app might handle this more gracefully.
    if (!userProfile) {
        // For now, we assume this is a transient state and will be resolved.
        // If this becomes a persistent issue, we'd need an error state.
        setAuthStatus('loading'); // Wait for profile creation
        return;
    }

    // Scenario 3: User has an unpaid subscription.
    if (userProfile.subscriptionStatus === 'unpaid') {
      if (pathname !== '/subscribe') {
        router.push('/subscribe');
      } else {
        setAuthStatus('finished'); // Already on the subscription page.
      }
      return;
    }

    // Scenario 4: User is paid.
    if (userProfile.subscriptionStatus === 'paid') {
      // Redirect away from public/auth pages.
      if (pathname === '/login' || pathname === '/signup' || pathname === '/subscribe') {
        router.push('/');
      } else {
        // User is on a protected page they have access to.
        setAuthStatus('finished');
      }
      return;
    }
    
  }, [user, isUserLoading, userProfile, isProfileLoading, router, pathname]);

  const isLoading = authStatus === 'loading' || authStatus === 'routing';

  if (isLoading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4">{authStatus === 'loading' ? 'Verifying access...' : 'Redirecting...'}</p>
      </div>
    );
  }
  
  // If all checks passed and no redirect was needed, render the children.
  return <>{children}</>;
}
