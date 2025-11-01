"use client";

import { useUser } from "@/firebase";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, CheckCircle } from "lucide-react";
import Script from "next/script";

function SubscribePageContent() {
  const { isUserLoading } = useUser();

  if (isUserLoading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Script async src="https://js.stripe.com/v3/buy-button.js" />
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
            <stripe-buy-button
              buy-button-id="buy_btn_1SOeDo7roDfqfezwRXHt5JTL"
              publishable-key="pk_test_51SORIM7roDfqfezwQ16lilQRmJtBKY9ZLy4gGnfrhHMAm9An5kcsum4Wof0wJHTJS294683HT6guah7sXcjD3fFd00vZbV8FdL"
            ></stripe-buy-button>
            <p className="text-center text-xs text-muted-foreground">
              Payments are securely processed by Stripe.
            </p>
          </CardFooter>
        </Card>
      </div>
    </>
  );
}

export default function SubscribePage() {
  return <SubscribePageContent />;
}
