'use client';

import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Loader2, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { UserProfile } from '@/lib/types';
import { useState, useEffect } from 'react';
import { AuthGuard } from '@/components/auth-guard';
import Script from 'next/script';

// Define the type for the Stripe Buy Button to satisfy TypeScript in JSX
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'stripe-buy-button': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        'buy-button-id': string;
        'publishable-key': string;
      };
    }
  }
}

function SubscribePageContent() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(
    () => (user && firestore ? doc(firestore, 'users', user.uid) : null),
    [user, firestore]
  );
  
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

  // Check for successful payment from URL query parameter.
  // This is triggered when Stripe redirects back to your app.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (query.get("session_id")) {
      toast({
        title: "Payment Successful!",
        description: "Thank you for subscribing. Your account has been upgraded.",
      });
      // The webhook will update the user's status, and the AuthGuard will redirect.
      // We can also clear the query params from the URL.
      router.replace('/subscribe');
    }
  }, [toast, router]);

  const isLoading = isUserLoading || (user && isProfileLoading);

  if (isLoading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <>
      <Script async src="https://js.stripe.com/v3/buy-button.js"></Script>
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-headline">
              Unlock Defect Plus
            </CardTitle>
            <CardDescription>
              A one-time payment for lifetime access.
            </CardDescription>
          </CardHeader>
          <CardContent>
              <div className="rounded-lg border-2 border-primary p-6">
                   <div className="flex justify-between items-baseline mb-6">
                      <h3 className="text-xl font-bold">Lifetime Access</h3>
                      <p className="text-3xl font-bold">$1.99</p>
                  </div>
                  <ul className="space-y-3 text-sm">
                      <li className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-primary" />
                          Unlimited Defect Tracking
                      </li>
                      <li className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-primary" />
                          AI-Powered Summaries
                      </li>
                      <li className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-primary" />
                          PDF Report Generation
                      </li>
                       <li className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-primary" />
                          Email Support
                      </li>
                  </ul>
              </div>
          </CardContent>
          <CardFooter className='flex-col gap-4'>
            <stripe-buy-button
              buy-button-id="buy_btn_1SObnu7roDfqfezwG020HeNB"
              publishable-key="pk_test_51SORIM7roDfqfezwQ16lilQRmJtBKY9ZLy4gGnfrhHMAm9An5kcsum4Wof0wJHTJS294683HT6guah7sXcjD3fFd00vZbV8FdL"
            />
            <p className="text-xs text-muted-foreground text-center">
              You will be redirected to Stripe to complete your purchase.
            </p>
          </CardFooter>
        </Card>
      </div>
    </>
  );
}

export default function SubscribePage() {
    return (
        <AuthGuard>
          <SubscribePageContent />
        </AuthGuard>
    )
}
