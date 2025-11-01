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

// Make sure to install and import the Stripe SDK
// npm install @stripe/stripe-js
import { loadStripe } from '@stripe/stripe-js';
import { Elements, useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');

function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      // Stripe.js has not yet loaded.
      // Make sure to disable form submission until Stripe.js has loaded.
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        // Make sure to change this to your payment completion page
        return_url: `${window.location.origin}`,
      },
      redirect: 'if_required', // Important!
    });

    if (error) {
      // This point will only be reached if there is an immediate error when
      // confirming the payment. Otherwise, your customer will be redirected to
      // your `return_url`. For some payment methods like iDEAL, your customer will
      // be redirected to an intermediate site first to authorize the payment, then
      // redirected to the `return_url`.
      if (error.type === "card_error" || error.type === "validation_error") {
        setErrorMessage(error.message || 'An unexpected error occurred.');
      } else {
        setErrorMessage("An unexpected error occurred.");
      }
    } else {
        toast({
            title: "Payment Successful!",
            description: "Welcome to Defect Plus! You're all set.",
        });
        router.push('/');
    }

    setIsProcessing(false);
  };

  return (
    <form id="payment-form" onSubmit={handleSubmit}>
      <PaymentElement id="payment-element" />
      <Button disabled={isProcessing || !stripe || !elements} id="submit" className="w-full mt-6">
        <span id="button-text">
          {isProcessing ? <Loader2 className="animate-spin" /> : "Pay now"}
        </span>
      </Button>
      {/* Show any error or success messages */}
      {errorMessage && <div id="payment-message" className="text-destructive text-sm mt-2">{errorMessage}</div>}
    </form>
  )
}


function SubscribePageContent() {
  const [isProcessing, setIsProcessing] = useState(false);
  const { user, isUserLoading } = useUser();
  const app = useFirebaseApp();
  const { toast } = useToast();
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const createPayment = async () => {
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
      const functions = getFunctions(app, 'us-central1');
      const createPaymentIntent = httpsCallable(functions, "createPaymentIntent");

      const result: any = await createPaymentIntent({
        amount: 199, // $1.99 in cents
        currency: "usd",
      });

      if (result.data.clientSecret) {
        setClientSecret(result.data.clientSecret);
      } else {
        throw new Error("Could not retrieve client secret.");
      }

    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      toast({
        variant: "destructive",
        title: "Payment Error",
        description: error.message || "An unexpected error occurred creating the payment intent.",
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
            {clientSecret ? (
                 <Elements options={{ clientSecret }} stripe={stripePromise}>
                    <CheckoutForm />
                 </Elements>
            ) : (
                <>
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
                     <Button
                        className="w-full mt-6"
                        onClick={createPayment}
                        disabled={isProcessing}
                    >
                        {isProcessing && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        {isProcessing ? "Initializing..." : "Subscribe Now"}
                    </Button>
                </>
            )}
        </CardContent>
        <CardFooter className="flex-col gap-4">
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
