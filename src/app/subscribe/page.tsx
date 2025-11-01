'use client';

import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { doc, setDoc } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Loader2, CheckCircle, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { UserProfile } from '@/lib/types';
import { useState, useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { AuthGuard } from '@/components/auth-guard';

function SubscribePageContent() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const userDocRef = useMemoFirebase(
    () => (user && firestore ? doc(firestore, 'users', user.uid) : null),
    [user, firestore]
  );
  
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

  // Check for successful payment from URL query parameter
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (query.get("session_id")) {
      toast({
        title: "Payment Successful!",
        description: "Thank you for subscribing. Your account has been upgraded.",
      });
      // The webhook will update the user's status, and the AuthGuard will redirect.
    }
  }, [toast, router]);


  const handleSubscribe = async () => {
    if (!user) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'You must be logged in to subscribe.',
        });
        return;
    }

    setIsProcessing(true);

    try {
        const functions = getFunctions();
        const createStripeCheckoutSession = httpsCallable(functions, 'createStripeCheckoutSession');
        
        const result = await createStripeCheckoutSession({
            origin: window.location.origin
        });

        const url = (result.data as any)?.url;

        if (url) {
          // Redirect the user to the Stripe Checkout page
          window.location.href = url;
        } else {
          throw new Error("Checkout URL was not returned from the function.");
        }
        
    } catch (error: any) {
        console.error("Error creating Stripe checkout session:", error);
        toast({
            variant: 'destructive',
            title: 'Payment Failed',
            description: error.message || 'An unexpected error occurred while setting up payment.',
        });
        setIsProcessing(false);
    }
    // No need to set isProcessing to false if redirecting.
  };

  const isLoading = isUserLoading || (user && isProfileLoading);

  if (isLoading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-headline">
            Unlock Defect Plus
          </CardTitle>
          <CardDescription>
            Choose a plan to get started.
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
        <CardFooter>
          <Button className="w-full" onClick={handleSubscribe} disabled={isProcessing}>
            {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isProcessing ? 'Redirecting to payment...' : 'Subscribe Now'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function SubscribePage() {
    return (
        <AuthGuard>
          <SubscribePageContent />
        </AuthGuard>
    )
}
