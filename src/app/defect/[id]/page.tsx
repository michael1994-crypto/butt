'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter, notFound, useParams } from 'next/navigation';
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
import { Loader2 } from 'lucide-react';

export default function DefectPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const isAddingNew = id === 'new';

  const defectDocRef = useMemoFirebase(
    () =>
      firestore && user && !isAddingNew
        ? doc(firestore, 'users', user.uid, 'defects', id)
        : null,
    [firestore, user, isAddingNew, id]
  );

  const {
    data: defectData,
    isLoading,
    error,
  } = useDoc<Omit<Defect, 'id'>>(defectDocRef);

  const defect = useMemo(() => {
    if (!defectData) return null;
    return {
      id: defectDocRef?.id, // Make sure to add the id
      ...defectData,
      createdAtDate: defectData.createdAt ? defectData.createdAt.toDate() : new Date(),
    };
  }, [defectData, defectDocRef]);

  const handleSave = (
    defectData: Omit<Defect, 'id' | 'createdAt' | 'createdAtDate'>
  ) => {
    if (!firestore || !user) return;
    const collectionRef = collection(firestore, 'users', user.uid, 'defects');

    if (isAddingNew) {
      const placeholder = PlaceHolderImages.find(
        (i) => i.id === 'new-defect-placeholder'
      );
      const newDefect = {
        ...defectData,
        createdAt: serverTimestamp() as Timestamp,
        image: defectData.image || (placeholder?.imageUrl ?? ''),
        imageHint: defectData.image
          ? 'custom image'
          : placeholder?.imageHint ?? 'construction tools',
      };
      addDocumentNonBlocking(collectionRef, newDefect).then((docRef) => {
        if (docRef) {
          router.push(`/defect/${docRef.id}`);
        } else {
          router.push('/');
        }
      });
    } else if (defect) {
      const docRef = doc(collectionRef, id);
      updateDocumentNonBlocking(docRef, defectData);
      // No navigation needed for autosave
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

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
     return (
      <div className="flex h-full items-center justify-center text-destructive">
        <p>Error loading defect: {error.message}</p>
      </div>
    );
  }

  if (!isAddingNew && !defect) {
    // This could be because the document is still loading or doesn't exist
    // Let's show a loader until we are sure it's not found
     if (!isLoading) {
      notFound();
    }
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <DefectForm
      defect={defect}
      onSave={handleSave}
      onCancel={handleCancel}
      isAddingNew={isAddingNew}
      onDelete={handleDelete}
    />
  );
}
