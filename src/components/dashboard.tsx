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
} from 'firebase/firestore';
import type { Defect } from '@/lib/types';
import { DefectList } from '@/components/defect-list';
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

// Custom hook to fetch defects
function useDefects() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const [defects, setDefects] = useState<WithId<Omit<Defect, 'id'>>[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const defectsCollectionRef = useMemoFirebase(
    () => (user && firestore ? collection(firestore, 'users', user.uid, 'defects') : null),
    [user, firestore]
  );
  
  const defectsQuery = useMemoFirebase(
    () => (defectsCollectionRef ? query(defectsCollectionRef, orderBy('createdAt', 'desc')) : null),
    [defectsCollectionRef]
  );

  useEffect(() => {
    if (isUserLoading) {
      setIsLoading(true);
      return;
    }
    if (!user || !defectsQuery) {
      setDefects([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    const unsubscribe = onSnapshot(
      defectsQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const results: WithId<Omit<Defect, 'id'>>[] = [];
        snapshot.forEach((doc) => {
          results.push({ ...(doc.data() as Omit<Defect, 'id'>), id: doc.id });
        });
        setDefects(results);
        setIsLoading(false);
      },
      (err: FirestoreError) => {
        console.error("Error fetching defects:", err);
        setError(err);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [defectsQuery, defectsCollectionRef, user, isUserLoading]);

  return { defects, isLoading, error };
}


export function Dashboard() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  
  const { defects, isLoading: defectsLoading, error: defectsError } = useDefects();

  const defectsCollection = useMemoFirebase(
    () =>
      user && firestore
        ? collection(firestore, 'users', user.uid, 'defects')
        : null,
    [user, firestore]
  );

  const fileInputRef = useRef<HTMLInputElement>(null);


  const handleBackup = () => {
    if (!defects) return;
    try {
      const backupData = JSON.stringify(
        defects.map((d) => ({
          ...d,
          // Convert Firestore Timestamps to ISO strings for serialization
          createdAt: d.createdAt
            ? (d.createdAt as Timestamp).toDate().toISOString()
            : new Date().toISOString(),
          updatedAt: d.updatedAt
            ? (d.updatedAt as Timestamp).toDate().toISOString()
            : new Date().toISOString(),
        })),
        null,
        2
      );
      const blob = new Blob([backupData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `defects-backup-${
        new Date().toISOString().split('T')[0]
      }.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Backup failed:', error);
    }
  };
  
  const handleSeedData = async () => {
    if (!defectsCollection || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Firestore is not available. Cannot seed data.',
      });
      return;
    }

    const seedDefects: Omit<Defect, 'id' | 'createdAtDate'>[] = [
      {
        title: 'Cracked Foundation in Basement',
        description:
          'A significant crack has appeared in the foundation wall of the basement, running vertically from the floor to about halfway up the wall. It appears to be about 1/4 inch wide at its widest point. Moisture is visible along the crack.',
        location: 'Basement, North Wall',
        severity: 'High',
        assignee: 'Structural Team',
        status: 'Open',
        image: 'https://picsum.photos/seed/1/800/600',
        imageHint: 'cracked wall',
        categories: ['Structural', 'Water Damage'],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      },
      {
        title: 'Leaking Pipe Under Kitchen Sink',
        description:
          'A persistent drip is coming from the cold water supply line under the kitchen sink. The area under the sink is damp and shows signs of water damage on the cabinet floor. The leak appears to be coming from the valve.',
        location: 'Kitchen, Under Sink',
        severity: 'Medium',
        assignee: 'Plumbing Crew',
        status: 'In Progress',
        image: 'https://picsum.photos/seed/2/800/600',
        imageHint: 'leaking pipe',
        categories: ['Plumbing', 'Kitchen'],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      },
      {
        title: 'Faulty Wiring in Master Bedroom Outlet',
        description:
          'The top socket of the outlet on the east wall of the master bedroom is not working. There is a slight burning smell when an appliance is plugged in. The outlet cover is discolored and warm to the touch.',
        location: 'Master Bedroom, East Wall',
        severity: 'Critical',
        assignee: 'Elecrician',
        status: 'Open',
        image: 'https://picsum.photos/seed/3/800/600',
        imageHint: 'faulty wiring',
        categories: ['Electrical', 'Safety Hazard'],
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      },
    ];

    try {
      const batch = writeBatch(firestore);
      seedDefects.forEach((defectData) => {
        const docRef = collection(defectsCollection.firestore, defectsCollection.path);
        // We need to call `doc()` on collection to get a new doc ref for each item
        batch.set(doc(docRef), defectData);
      });
      await batch.commit();
      toast({
        title: 'Success',
        description: `${seedDefects.length} sample defects have been created.`,
      });
    } catch (error) {
      console.error('Error seeding data:', error);
      toast({
        variant: 'destructive',
        title: 'Error Seeding Data',
        description: 'Could not create sample defects. Please try again.',
      });
    }
  };

  const handleRestore = (event: React.ChangeEvent<HTMLInputElement>) => {
    // Restore functionality would need to be re-implemented to write to Firestore.
    // This is a more complex operation involving parsing and batch writing.
    // For now, we will disable this button's logic.
    console.log('Restore functionality needs Firestore implementation.');
  };

  const handleClearAll = async () => {
    if (!defectsCollection || !firestore) return;
    try {
      const querySnapshot = await getDocs(defectsCollection);
      const batch = writeBatch(firestore);
      querySnapshot.forEach((doc) => {
        batch.delete(doc.ref);
      });
      await batch.commit();
      toast({
        title: 'Success',
        description: 'All defects have been deleted.',
      });
    } catch (error) {
      console.error('Error clearing defects:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not delete defects. Please try again.',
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

  const defectsWithDate = useMemo(() =>
    defects?.map((d) => ({
      ...d,
      createdAtDate: d.createdAt ? (d.createdAt as Timestamp).toDate() : new Date(),
    })) || [], [defects]);

  if (defectsLoading) {
    return (
      <div className="flex h-dvh w-full flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading Your Defects...</p>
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
                <Button asChild variant="default">
                  <Link href="/defect/new">
                    <Plus className="mr-2 h-4 w-4" /> New Defect
                  </Link>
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
                    <DropdownMenuItem onClick={handleBackup}>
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
                    <DropdownMenuItem onClick={handleSeedData}>
                      <Database className="mr-2 h-4 w-4" />
                      Seed Data
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <AlertDialogTrigger asChild>
                      <DropdownMenuItem
                        className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                        disabled={!defects || defects.length === 0}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Clear All Defects
                      </DropdownMenuItem>
                    </AlertDialogTrigger>
                  </DropdownMenuContent>
                </DropdownMenu>

                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete
                      all {defects?.length || 0} defects.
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
              <DefectList defects={defectsWithDate} />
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
               <p>Select a defect to see details or</p>
               <Button asChild variant="link" className="px-1">
                <Link href="/defect/new">create a new one.</Link>
               </Button>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
