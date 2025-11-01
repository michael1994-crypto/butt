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

  const handleSubscribe = async () => {
    if (!user || !userDocRef) {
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
        const createPaymentIntent = httpsCallable(functions, 'createPaymentIntent');
        
        // This is where you would integrate a real payment provider like Stripe Elements
        // For this demo, we'll call the function and log the secret.
        const result = await createPaymentIntent({
            amount: 199, // $1.99 in cents
            currency: "usd",
            userId: user.uid
        });

        const clientSecret = (result.data as any)?.clientSecret;

        if (clientSecret) {
          console.log("PaymentIntent clientSecret:", clientSecret);
          
          // For this test, we will simulate a successful payment after getting the secret
          // and update the user's status.
          const updatedData = { subscriptionStatus: 'paid' as const };
          await setDoc(userDocRef, updatedData, { merge: true });

          toast({
              title: 'Payment Intent Created!',
              description: "Check the console for the clientSecret. Redirecting...",
          });

        } else {
          throw new Error("clientSecret was not returned from the function.");
        }
        
    } catch (error: any) {
        console.error("Error creating payment:", error);
        toast({
            variant: 'destructive',
            title: 'Payment Failed',
            description: error.message || 'An unexpected error occurred.',
        });
        const permissionError = new FirestorePermissionError({
            path: 'createPaymentIntent (Cloud Function)',
            operation: 'write',
            requestResourceData: { userId: user.uid, amount: 199, currency: 'usd' }
        });
        errorEmitter.emit('permission-error', permissionError);
    } finally {
        setIsProcessing(false);
    }
  };

  if (isUserLoading || isProfileLoading) {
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
            {isProcessing ? 'Processing...' : 'Subscribe Now'}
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
