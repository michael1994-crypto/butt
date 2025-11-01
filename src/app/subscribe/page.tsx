"use client";

import { useState } from "react";
import { getFunctions, httpsCallable } from "firebase/functions";
import { useUser, useFirebaseApp } from "@/firebase";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation';
import { loadStripe } from '@stripe/stripe-js';

// Initialize Stripe.js with the publishable key from environment variables.
// It is safe to expose this key in client-side code.
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');

function SubscribePageContent() {
  const [isProcessing, setIsProcessing] = useState(false);
  const { user, isUserLoading } = useUser();
  const app = useFirebaseApp();
  const { toast } = useToast();
  const router = useRouter();

  const handleSubscribeClick = async () => {
    setIsProcessing(true);

    if (!user) {
      toast({
        variant: "destructive",
        title: "Not Authenticated",
        description: "You must be signed in to subscribe.",
      });
      setIsProcessing(false);
      return;
    }

    try {
      // Get a reference to the callable function.
      // Make sure the function is deployed in the 'us-central1' region or change it accordingly.
      const functions = getFunctions(app, 'us-central1');
      const createCheckoutSession = httpsCallable(functions, "createStripeCheckoutSession");

      // Call the function. No data is needed as the price is fixed on the backend.
      const result: any = await createCheckoutSession({});

      if (result.data.sessionId) {
        // If the session ID is returned, get a Stripe instance.
        const stripe = await stripePromise;
        if (!stripe) {
            throw new Error("Stripe.js has not loaded yet.");
        }
        // Redirect the user to the Stripe-hosted checkout page.
        await stripe.redirectToCheckout({ sessionId: result.data.sessionId });
      } else {
        throw new Error("Could not create checkout session.");
      }

    } catch (error: any) {
      console.error("Error creating checkout session:", error);
      toast({
        variant: "destructive",
        title: "Payment Error",
        description: error.message || "An unexpected error occurred.",
      });
    } finally {
      setIsProcessing(false);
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
                <div className="mb-6 flex items-baseline justify-between">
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
        <CardFooter className="flex-col gap-4">
           <Button
                className="w-full"
                onClick={handleSubscribeClick}
                disabled={isProcessing}
            >
                {isProcessing && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {isProcessing ? "Redirecting..." : "Subscribe Now"}
            </Button>
          <p className="text-center text-xs text-muted-foreground">
            Payments are securely processed by Stripe.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function SubscribePage() {
    return <SubscribePageContent />
}
