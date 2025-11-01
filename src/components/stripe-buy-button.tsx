'use client';
import React from 'react';
import Script from 'next/script';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'stripe-buy-button': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        'buy-button-id': string;
        'publishable-key': string;
        'client-reference-id'?: string;
        'success-url'?: string;
        'cancel-url'?: string;
      };
    }
  }
}

interface StripeBuyButtonProps {
  buyButtonId: string;
  publishableKey: string;
  clientReferenceId?: string;
  successUrl?: string;
  cancelUrl?: string;
}

export function StripeBuyButton({
  buyButtonId,
  publishableKey,
  clientReferenceId,
  successUrl,
  cancelUrl,
}: StripeBuyButtonProps) {
  return (
    <>
      <Script async src="https://js.stripe.com/v3/buy-button.js" />
      <stripe-buy-button
        buy-button-id={buyButtonId}
        publishable-key={publishableKey}
        client-reference-id={clientReferenceId}
        success-url={successUrl}
        cancel-url={cancelUrl}
      />
    </>
  );
}
