'use client';

import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * This component listens for Firestore permission errors and displays them
 * as toasts during development. It is essential for the debugging loop.
 */
export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handlePermissionError = (error: FirestorePermissionError) => {
      console.error('Caught Firestore Permission Error:', error);

      // In a development environment, we can throw the error to make it
      // visible in the Next.js error overlay, which is very helpful for debugging.
      if (process.env.NODE_ENV === 'development') {
        // We throw the error in a timeout to break out of the current React render cycle
        setTimeout(() => {
          throw error;
        }, 0);
      } else {
        // In production, we might just show a generic toast.
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'You do not have permission to perform this action.',
        });
      }
    };

    errorEmitter.on('permission-error', handlePermissionError);

    return () => {
      errorEmitter.off('permission-error', handlePermissionError);
    };
  }, [toast]);

  // This component does not render anything itself.
  return null;
}
