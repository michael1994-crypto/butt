'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ClipboardList, Plus, Upload, Download, Loader2 } from 'lucide-react';
import {
  useFirestore,
  useUser,
  useAuth,
  useCollection,
  useMemoFirebase,
} from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { collection } from 'firebase/firestore';
import type { Defect } from '@/lib/types';
import { DefectList } from '@/components/defect-list';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export function Dashboard({ children }: { children?: React.ReactNode }) {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  const defectsCollection = useMemoFirebase(
    () =>
      user && firestore
        ? collection(firestore, 'users', user.uid, 'defects')
        : null,
    [user, firestore]
  );

  const {
    data: defects,
    isLoading: defectsLoading,
    error: defectsError,
  } = useCollection<Omit<Defect, 'id'>>(defectsCollection);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user && !isUserLoading) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  const handleBackup = () => {
    if (!defects) return;
    try {
      const backupData = JSON.stringify(
        defects.map((d) => ({
          ...d,
          // Convert Firestore Timestamps to ISO strings for serialization
          createdAt: d.createdAt ? d.createdAt.toDate().toISOString() : new Date().toISOString(),
        })),
        null,
        2
      );
      const blob = new Blob([backupData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `defects-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Backup failed:', error);
    }
  };

  const handleRestore = (event: React.ChangeEvent<HTMLInputElement>) => {
    // Restore functionality would need to be re-implemented to write to Firestore.
    // This is a more complex operation involving parsing and batch writing.
    // For now, we will disable this button's logic.
    console.log('Restore functionality needs Firestore implementation.');
  };

  const defectsWithDate =
    defects?.map((d) => ({
      ...d,
      createdAtDate: d.createdAt ? d.createdAt.toDate() : new Date(),
    })) || [];

  if (isUserLoading || defectsLoading) {
    return (
       <div className="flex h-dvh w-full flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading Your Defects...</p>
      </div>
    )
  }

  return (
    <div className="grid h-dvh w-full md:grid-cols-[350px_1fr]">
      <div className="flex h-dvh flex-col border-r bg-card font-body text-foreground">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-6 shadow-sm">
          <div className="flex items-center gap-3">
            <ClipboardList className="h-8 w-8 text-primary" />
            <h1 className="font-headline text-2xl font-bold">
              <Link href="/">Defect Plus</Link>
            </h1>
          </div>
        </header>
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex h-16 shrink-0 items-center justify-between border-b px-6">
            <div className="flex items-center gap-2">
              <Button asChild variant="default">
                <Link href="/defect/new">
                  <Plus className="mr-2 h-4 w-4" /> New Defect
                </Link>
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleRestore}
                className="hidden"
                accept="application/json"
              />
              <Button variant="outline" onClick={handleBackup}>
                <Download className="mr-2 h-4 w-4" /> Backup
              </Button>
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled
              >
                <Upload className="mr-2 h-4 w-4" /> Restore
              </Button>
            </div>
          </div>
          <main className="flex-1 overflow-y-auto">
            <DefectList defects={defectsWithDate} />
          </main>
        </div>
      </div>
       <div className="flex flex-col overflow-y-auto bg-background p-4 sm:p-6 md:p-8">
        {children || (
          <div className="m-auto flex flex-col items-center justify-center text-center">
              <ClipboardList className="h-16 w-16 text-muted-foreground/50" />
              <h2 className="mt-4 font-headline text-2xl font-semibold">Welcome to Defect Plus</h2>
              <p className="mt-2 text-muted-foreground">Select a defect from the list to view its details, or create a new one to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
