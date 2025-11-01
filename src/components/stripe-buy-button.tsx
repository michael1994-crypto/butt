'use client';
import React, { useEffect, useRef } from 'react';
import Script from 'next/script';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'stripe-buy-button': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
    }
  }
}

interface StripeBuyButtonProps {
    buyButtonId: string;
    publishableKey: string;
    clientReferenceId?: string;
}

export function StripeBuyButton({ buyButtonId, publishableKey, clientReferenceId}: StripeBuyButtonProps) {
  const buttonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (buttonRef.current && window.customElements.get('stripe-buy-button')) {
      const stripeButton = document.createElement('stripe-buy-button');
      stripeButton.setAttribute('buy-button-id', buyButtonId);
      stripeButton.setAttribute('publishable-key', publishableKey);
      if (clientReferenceId) {
        stripeButton.setAttribute('client-reference-id', clientReferenceId);
      }
      // Clear previous button before appending new one
      while(buttonRef.current.firstChild) {
          buttonRef.current.removeChild(buttonRef.current.firstChild);
      }
      buttonRef.current.appendChild(stripeButton);
    }
  }, [buyButtonId, publishableKey, clientReferenceId]);
  
  return (
    <>
      <Script async src="https://js.stripe.com/v3/buy-button.js" />
      <div ref={buttonRef} />
    </>
  );
}
