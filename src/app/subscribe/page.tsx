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
import { getFunctions, httpsCallable } from 'firebase/functions';
import { Button } from '@/components/ui/button';


function SubscribePageContent() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Check for successful payment from URL query parameter.
  // This is triggered when Stripe redirects back to your app.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (query.get("session_id")) {
      toast({
        title: "Payment Successful!",
        description: "Thank you for subscribing. Your account has been upgraded.",
        duration: 5000,
      });
      // The webhook will update the user's status, and the AuthGuard will redirect.
      // We can also clear the query params from the URL for a cleaner look.
      router.replace('/');
    }
  }, [toast, router]);

  const handleSubscribeClick = async () => {
      if (!user) {
          toast({
              variant: 'destructive',
              title: 'Not logged in',
              description: 'You must be logged in to subscribe.'
          });
          return;
      }

      setIsRedirecting(true);

      try {
          const functions = getFunctions();
          const createStripeCheckoutSession = httpsCallable(functions, 'createStripeCheckoutSession');
          
          const result: any = await createStripeCheckoutSession({
              origin: window.location.origin
          });
          
          if (result.data.url) {
              // Redirect to Stripe's checkout page
              window.location.href = result.data.url;
          } else {
              throw new Error('No checkout URL returned.');
          }

      } catch (error: any) {
          console.error("Error creating Stripe checkout session:", error);
          toast({
              variant: 'destructive',
              title: 'Checkout Error',
              description: error.message || 'Could not initiate checkout. Please try again.'
          });
          setIsRedirecting(false);
      }
  };


  if (isUserLoading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <>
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
             <Button className="w-full" onClick={handleSubscribeClick} disabled={isRedirecting}>
                {isRedirecting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isRedirecting ? 'Redirecting to Checkout...' : 'Subscribe Now'}
            </Button>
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
