'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

function DebugLog({ error }: { error: FirestorePermissionError }) {
  return (
    <div className="mt-4 rounded-md bg-destructive/10 p-3">
      <h3 className="font-semibold text-destructive">Debug Log:</h3>
      <pre className="mt-1 whitespace-pre-wrap text-xs text-destructive/80">
        <code>{error.message}</code>
      </pre>
    </div>
  );
}

export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handleError = (error: FirestorePermissionError) => {
      console.error('Caught Firestore Permission Error:', error.message);
      toast({
        variant: 'destructive',
        title: 'Firestore Permission Error',
        description: 'Check the console for the full debug log.',
        duration: 20000, // Keep toast open longer
        action: <DebugLog error={error} />,
      });

      // For Next.js dev overlay, we need to throw an actual error
      if (process.env.NODE_ENV === 'development') {
         throw error;
      }
    };

    errorEmitter.on('permission-error', handleError);

    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, [toast]);

  return null; // This component does not render anything itself
}
