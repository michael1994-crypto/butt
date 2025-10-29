'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ClipboardList,
  Plus,
  Upload,
  Download,
  Loader2,
  Trash2,
  Settings,
  Database,
  LogOut,
  RefreshCw,
  FilePlus,
} from 'lucide-react';
import {
  useFirestore,
  useUser,
  useAuth,
  useMemoFirebase,
} from '@/firebase';
import {
  collection,
  writeBatch,
  getDocs,
  onSnapshot,
  Query,
  DocumentData,
  CollectionReference,
  FirestoreError,
  QuerySnapshot,
  query,
  orderBy,
  Timestamp,
  doc,
  setDoc,
  addDoc,
} from 'firebase/firestore';
import type { Defect, Report } from '@/lib/types';
import { ReportList } from '@/components/report-list';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { WithId } from '@/firebase/firestore/use-collection';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { signOut } from 'firebase/auth';

// Custom hook to fetch reports
function useReports() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const [reports, setReports] = useState<WithId<Report>[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const reportsCollectionRef = useMemoFirebase(
    () => (user && firestore ? collection(firestore, 'reports') : null),
    [user, firestore]
  );
  
  const reportsQuery = useMemoFirebase(
    () => (reportsCollectionRef ? query(reportsCollectionRef, orderBy('generationDate', 'desc')) : null),
    [reportsCollectionRef]
  );

  useEffect(() => {
    if (isUserLoading) {
      setIsLoading(true);
      return;
    }
    if (!user || !reportsQuery) {
      setReports([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const unsubscribe = onSnapshot(
      reportsQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const results: WithId<Report>[] = [];
        snapshot.forEach((doc) => {
          results.push({ ...(doc.data() as Report), id: doc.id });
        });
        setReports(results);
        setIsLoading(false);
      },
      (err: FirestoreError) => {
        console.error("Error fetching reports:", err);
        setError(err);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [reportsQuery, user, isUserLoading]);

  return { reports, isLoading, error };
}


export function Dashboard() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  
  const { reports, isLoading: reportsLoading, error: reportsError } = useReports();
  const [isCreatingReport, setIsCreatingReport] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreateReport = async () => {
    if (!user || !firestore) return;
    setIsCreatingReport(true);
    try {
      const reportsCollection = collection(firestore, 'reports');
      const newReport: Omit<Report, 'id'> = {
        reportName: `New Report - ${new Date().toLocaleDateString()}`,
        generationDate: Timestamp.now(),
        defectIds: [],
        ownerId: user.uid,
      };
      const docRef = await addDoc(reportsCollection, newReport);
      router.push(`/report/${docRef.id}/edit`);
    } catch (e) {
      console.error("Error creating report:", e);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not create a new report.',
      });
      setIsCreatingReport(false);
    }
  };


  const handleBackup = () => {
    // This would need to be updated to backup reports and their defects
    console.log('Backup functionality needs to be updated.');
  };
  

  const handleRestore = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('Restore functionality needs Firestore implementation.');
  };

  const handleClearAll = async () => {
    // This would need to be updated to clear reports and their defects
     if (!firestore || !user) return;
    try {
      const reportsSnapshot = await getDocs(query(collection(firestore, 'reports'), where('ownerId', '==', user.uid)));
      const defectsSnapshot = await getDocs(query(collection(firestore, 'users', user.uid, 'defects')));
      
      const batch = writeBatch(firestore);
      reportsSnapshot.forEach(doc => batch.delete(doc.ref));
      defectsSnapshot.forEach(doc => batch.delete(doc.ref));
      
      await batch.commit();

      toast({
        title: 'Success',
        description: 'All reports and defects have been deleted.',
      });
    } catch (error) {
      console.error('Error clearing data:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not delete data. Please try again.',
      });
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.error('Error signing out:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not sign out. Please try again.',
      });
    }
  };

  const handleResetSubscription = async () => {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not reset subscription status. User not found.',
      });
      return;
    }
    try {
      const userRef = doc(firestore, 'users', user.uid);
      await setDoc(userRef, { subscriptionStatus: 'unpaid' }, { merge: true });
      toast({
        title: 'Subscription Reset',
        description: 'Your account has been reset. You can now test the payment flow again.',
      });
      // The AuthGuard will automatically redirect to /subscribe
    } catch (error) {
      console.error('Error resetting subscription:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not reset subscription. Please try again.',
      });
    }
  };

  const reportsWithDate = useMemo(() =>
    reports?.map((r) => ({
      ...r,
      generationDateDate: r.generationDate ? (r.generationDate as Timestamp).toDate() : new Date(),
    })) || [], [reports]);

  if (reportsLoading) {
    return (
      <div className="flex h-dvh w-full flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading Your Reports...</p>
      </div>
    );
  }

  return (
    <div className="flex h-dvh w-full flex-col">
      <div className="grid h-dvh grid-rows-[auto_1fr] bg-card font-body text-foreground">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-6 shadow-sm">
          <div className="flex items-center gap-3">
            <ClipboardList className="h-8 w-8 text-primary" />
            <h1 className="font-headline text-2xl font-bold">
              <Link href="/">Defect Plus</Link>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-sm text-muted-foreground hidden sm:block">{user?.email}</p>
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                 <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.photoURL || undefined} alt={user?.displayName || ''} />
                    <AvatarFallback>{user?.email?.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleResetSubscription}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Reset Subscription
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="grid grid-cols-1 overflow-hidden md:grid-cols-[380px_1fr]">
          <div className="flex flex-col border-r">
            <div className="flex h-16 shrink-0 items-center justify-between border-b px-4">
              <div className="flex items-center gap-2">
                 <Button onClick={handleCreateReport} disabled={isCreatingReport}>
                  {isCreatingReport ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <FilePlus className="mr-2 h-4 w-4" />
                  )}
                  New Report
                </Button>
              </div>
              <AlertDialog>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon">
                      <Settings className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={handleBackup} disabled>
                      <Download className="mr-2 h-4 w-4" />
                      Backup Data
                    </DropdownMenuItem>
                     <DropdownMenuItem
                      onClick={() => fileInputRef.current?.click()}
                      disabled
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Restore Data
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <AlertDialogTrigger asChild>
                      <DropdownMenuItem
                        className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                        disabled={!reports || reports.length === 0}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Clear All Data
                      </DropdownMenuItem>
                    </AlertDialogTrigger>
                  </DropdownMenuContent>
                </DropdownMenu>

                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete
                      all {reports?.length || 0} reports and their associated defects.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleClearAll}>
                      Delete All
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
            <main className="flex-1 overflow-y-auto">
              <ReportList reports={reportsWithDate} />
               <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleRestore}
                  className="hidden"
                  accept="application/json"
                />
            </main>
          </div>
           <div className="hidden md:flex items-center justify-center bg-gray-50/50">
             <div className="text-center text-gray-500">
               <p>Select a report to see details or</p>
               <Button onClick={handleCreateReport} variant="link" className="px-1" disabled={isCreatingReport}>
                create a new one.
               </Button>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
