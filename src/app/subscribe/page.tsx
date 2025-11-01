'use client';

import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { doc, setDoc } from 'firebase/firestore';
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
import { AuthGuard } from '@/components/auth-guard';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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

  useEffect(() => {
    // This effect now correctly handles the redirect *away* from subscribe if the user is already paid.
    if (userProfile && userProfile.subscriptionStatus === 'paid') {
      router.push('/');
    }
  }, [userProfile, router]);


  if (isUserLoading || isProfileLoading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  // This prevents rendering the subscribe page content while the redirect is happening.
  if (userProfile && userProfile.subscriptionStatus === 'paid') {
    return (
       <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4">Redirecting...</p>
      </div>
    );
  }
  
  const handleSubscribe = async () => {
    if (!user || !userDocRef) return;

    setIsProcessing(true);
    
    const updatedData = { subscriptionStatus: 'paid' };

    setDoc(userDocRef, updatedData, { merge: true }).then(() => {
        toast({
            title: 'Payment Successful!',
            description: "Welcome to Defect Plus! You'll be redirected shortly.",
        });
        // FIX: Re-introduce the router push after successful payment.
        // The AuthGuard will handle cases where a paid user lands here, but for the
        // immediate user feedback, this is better.
        router.push('/');
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'update',
            requestResourceData: updatedData,
        });
        errorEmitter.emit('permission-error', permissionError);
    }).finally(() => {
        setIsProcessing(false);
    });
  };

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
