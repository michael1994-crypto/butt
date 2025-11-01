'use client';
import React, { useEffect, useRef } from 'react';
import Script from 'next/script';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'stripe-buy-button': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        'buy-button-id': string;
        'publishable-key': string;
        'client-reference-id'?: string;
      };
    }
  }
}

interface StripeBuyButtonProps {
    buyButtonId: string;
    publishableKey: string;
    clientReferenceId?: string;
}

export function StripeBuyButton({ buyButtonId, publishableKey, clientReferenceId}: StripeBuyButtonProps) {
  return (
    <>
      <Script async src="https://js.stripe.com/v3/buy-button.js" />
      <stripe-buy-button
        buy-button-id={buyButtonId}
        publishable-key={publishableKey}
        client-reference-id={clientReferenceId}
      />
    </>
  );
}
