'use client';

import { useEffect, useMemo } from 'react';
import { useRouter, notFound, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  doc,
  collection,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase';
import {
  addDocumentNonBlocking,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking,
} from '@/firebase/non-blocking-updates';
import type { Defect } from '@/lib/types';
import { DefectForm } from '@/components/defect-form';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

function DefectEditor({
  id,
  isAddingNew,
  user,
}: {
  id: string;
  isAddingNew: boolean;
  user: any;
}) {
  const router = useRouter();
  const firestore = useFirestore();

  console.log(`[DefectEditor] Rendering for id: ${id}, isAddingNew: ${isAddingNew}`);

  const defectDocRef = useMemoFirebase(
    () => {
      if (firestore && user && !isAddingNew) {
        console.log(`[DefectEditor] Creating Firestore doc ref for users/${user.uid}/defects/${id}`);
        return doc(firestore, 'users', user.uid, 'defects', id);
      }
      console.log(`[DefectEditor] Conditions not met for creating doc ref. isAddingNew: ${isAddingNew}, user: ${!!user}, firestore: ${!!firestore}`);
      return null;
    },
    [firestore, user, isAddingNew, id]
  );

  const {
    data: defectData,
    isLoading: isDefectLoading,
    error,
  } = useDoc<Omit<Defect, 'id'>>(defectDocRef);
  
  useEffect(() => {
    console.log('[DefectEditor-EFFECT] Loading state changed:', { isDefectLoading, defectData, error: error?.message });
  }, [isDefectLoading, defectData, error]);


  const defect = useMemo(() => {
    if (!defectData) return null;
    const result = {
      id: defectDocRef?.id,
      ...defectData,
      createdAtDate: defectData.createdAt
        ? defectData.createdAt.toDate()
        : new Date(),
    };
    console.log('[DefectEditor] Memoized defect:', result);
    return result;
  }, [defectData, defectDocRef]);

  const handleSave = (
    data: Omit<Defect, 'id' | 'createdAt' | 'createdAtDate'>
  ) => {
    if (!firestore || !user) return;
    const collectionRef = collection(firestore, 'users', user.uid, 'defects');

    if (isAddingNew) {
      const placeholder = PlaceHolderImages.find(
        (i) => i.id === 'new-defect-placeholder'
      );
      const newDefect = {
        ...data,
        createdAt: serverTimestamp() as Timestamp,
        image: data.image || (placeholder?.imageUrl ?? ''),
        imageHint: data.image
          ? 'custom image'
          : placeholder?.imageHint ?? 'construction tools',
      };
      addDocumentNonBlocking(collectionRef, newDefect).then((docRef) => {
        router.push('/');
      });
    } else if (defect) {
      const docRef = doc(collectionRef, id);
      updateDocumentNonBlocking(docRef, data);
      router.push('/');
    }
  };

  const handleDelete = (id: string) => {
    if (firestore && user) {
      const docRef = doc(firestore, 'users', user.uid, 'defects', id);
      deleteDocumentNonBlocking(docRef);
      router.push('/');
    }
  };

  const handleCancel = () => {
    router.push('/');
  };

  if (isDefectLoading) {
    console.log('[DefectEditor] Showing loader because isDefectLoading is true.');
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-2">Loading defect...</p>
      </div>
    );
  }

  // After loading, if it's not a new defect and we still have no data, then it's a 404.
  if (!isAddingNew && !defect) {
    console.error('[DefectEditor] Triggering 404 because !isAddingNew and !defect.');
    notFound();
  }

  if (error) {
    console.error('[DefectEditor] Showing error message:', error.message);
    return (
      <div className="flex h-full items-center justify-center text-destructive">
        <p>Error loading defect: {error.message}</p>
      </div>
    );
  }
  
  console.log('[DefectEditor] Rendering DefectForm.');
  return (
    <div className="container mx-auto max-w-3xl">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="icon" asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="font-headline text-3xl font-bold">
          {isAddingNew ? 'Create New Defect' : 'Edit Defect'}
        </h1>
      </div>
      <DefectForm
        defect={defect}
        onSave={handleSave}
        onCancel={handleCancel}
        isAddingNew={isAddingNew}
        onDelete={handleDelete}
      />
    </div>
  );
}

export default function DefectPage() {
  const { user, isUserLoading } = useUser();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const isAddingNew = id === 'new';

  useEffect(() => {
    console.log('[DefectPage-EFFECT] Auth state changed:', { isUserLoading, user: !!user, id, isAddingNew });
  }, [isUserLoading, user, id, isAddingNew]);

  if (isUserLoading) {
    console.log('[DefectPage] Showing loader because isUserLoading is true.');
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
         <p className="ml-2">Authenticating...</p>
      </div>
    );
  }
  
  // This is a key change. We must ensure there's a user before trying to load a defect.
  // The "isAddingNew" case allows us to proceed without a user for new anonymous sessions.
  if (!user && !isAddingNew) {
     console.log('[DefectPage] Waiting for user session before rendering editor.');
     return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-2">Waiting for user session...</p>
      </div>
    );
  }

  // We have a user (or we are creating a new defect), so we can render the editor.
  console.log('[DefectPage] Proceeding to render DefectEditor.');
  return <DefectEditor id={id} isAddingNew={isAddingNew} user={user} />;
}
