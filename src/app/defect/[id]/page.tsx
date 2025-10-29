'use client';

import { useMemo } from 'react';
import { useParams, notFound, useRouter } from 'next/navigation';
import { useFirestore, useUser, useMemoFirebase, useDoc } from '@/firebase';
import {
  doc,
  setDoc,
  addDoc,
  deleteDoc,
  collection,
  Timestamp,
} from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { DefectForm } from '@/components/defect-form';
import type { Defect } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';

function DefectEditor() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const isAddingNew = id === 'new';

  const defectDocRef = useMemoFirebase(
    () =>
      firestore && user && !isAddingNew
        ? doc(firestore, 'users', user.uid, 'defects', id)
        : null,
    [firestore, user, id, isAddingNew]
  );

  const {
    data: defectData,
    isLoading: isDefectLoading,
    error,
  } = useDoc<Omit<Defect, 'id'>>(defectDocRef);

  const defect = useMemo(() => {
    if (isAddingNew || !defectData) return null;
    return {
      id: defectDocRef?.id,
      ...defectData,
      createdAtDate: defectData.createdAt
        ? defectData.createdAt.toDate()
        : new Date(),
    };
  }, [isAddingNew, defectData, defectDocRef]);

  if (!isAddingNew && isDefectLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAddingNew && !defect && !isDefectLoading) {
    notFound();
  }

  const handleSave = async (
    data: Omit<Defect, 'id' | 'createdAt' | 'createdAtDate' | 'imageHint'>
  ) => {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'You must be logged in to save a defect.',
      });
      return;
    }

    try {
      if (isAddingNew) {
        // Create new defect
        const defectsCollection = collection(firestore, 'users', user.uid, 'defects');
        addDoc(defectsCollection, {
          ...data,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        }).catch(async (serverError) => {
          const permissionError = new FirestorePermissionError({
            path: defectsCollection.path,
            operation: 'create',
            requestResourceData: data,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
      } else {
        // Update existing defect
        if (!defectDocRef) return;
        setDoc(
          defectDocRef,
          { ...data, updatedAt: Timestamp.now() },
          { merge: true }
        ).catch(async (serverError) => {
          const permissionError = new FirestorePermissionError({
            path: defectDocRef.path,
            operation: 'update',
            requestResourceData: data,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
      }

      toast({
        title: 'Success!',
        description: `Defect has been ${isAddingNew ? 'created' : 'updated'}.`,
      });
      router.push('/');
    } catch (e) {
      console.error("Error saving defect:", e);
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: e instanceof Error ? e.message : 'Could not save defect.',
      });
    }
  };

  const handleDelete = async (defectId: string) => {
    if (!user || !firestore) return;
    try {
      const defectRefToDelete = doc(firestore, 'users', user.uid, 'defects', defectId);
      deleteDoc(defectRefToDelete).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: defectRefToDelete.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
      });
      toast({
        title: 'Defect Deleted',
        description: 'The defect has been successfully removed.',
      });
      router.push('/');
    } catch (e) {
      console.error("Error deleting defect:", e);
      toast({
        variant: 'destructive',
        title: 'Error Deleting',
        description: e instanceof Error ? e.message : 'Could not delete defect.',
      });
    }
  };

  const handleCancel = () => {
    router.push('/');
  };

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

export default function DefectPage() {
  const { id } = useParams<{ id: string }>();
  const { user, isUserLoading } = useUser();
  const isAddingNew = id === 'new';

  if (isUserLoading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4">Authenticating user...</p>
      </div>
    );
  }

  // Only render the editor if we are adding a new defect,
  // or if we have a confirmed user for an existing defect.
  if (isAddingNew || user) {
    return <DefectEditor />;
  }

  // Fallback for when user is not loaded for an existing defect.
  return (
    <div className="flex h-dvh items-center justify-center">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="ml-4">Preparing editor...</p>
    </div>
  );
}
