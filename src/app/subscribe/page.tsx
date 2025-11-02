"use client";

import { useUser, useAuth } from "@/firebase";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, CheckCircle, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { getFunctions, httpsCallable } from "firebase/functions";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";


function SubscribePageContent() {
  const { isUserLoading, user } = useUser();
  const auth = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const router = useRouter();


  const handleSubscribeClick = async () => {
    if (!auth.app) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Firebase not initialized.",
        });
        return;
    }
    setIsProcessing(true);
    const functions = getFunctions(auth.app);
    const createStripeCheckoutSession = httpsCallable(functions, 'createStripeCheckoutSession');

    try {
        const result: any = await createStripeCheckoutSession();
        if (result.data.url) {
            router.push(result.data.url);
        } else {
            throw new Error("No checkout URL returned from function.");
        }
    } catch (error: any) {
        console.error("Error calling createStripeCheckoutSession:", error);
        toast({
            variant: "destructive",
            title: "Could not start payment",
            description: error.message || "An unexpected error occurred. Please try again.",
        });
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
            <Button className="w-full" onClick={handleSubscribeClick} disabled={isProcessing}>
                {isProcessing ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Star className="mr-2 h-4 w-4" />
                )}
                {isProcessing ? "Redirecting to Checkout..." : "Unlock Lifetime Access"}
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
  return <SubscribePageContent />;
}
