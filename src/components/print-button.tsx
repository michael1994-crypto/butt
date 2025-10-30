'use client';

import { Printer } from 'lucide-react';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';

/**
 * A client component that renders a button to trigger the browser's print dialog.
 * It uses a native button element to avoid event conflicts.
 */
export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className={cn(buttonVariants({ variant: 'outline' }))}
    >
      <Printer className="mr-2 h-4 w-4" />
      Print / Save as PDF
    </button>
  );
}
