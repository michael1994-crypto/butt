'use server';

import {
  setDoc,
  addDoc,
  deleteDoc,
  collection,
  doc,
  getFirestore,
  type Firestore,
  Timestamp,
} from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { firebaseConfig } from '@/firebase/config';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

// This function initializes a CLIENT-SIDE firestore instance for server actions.
// It ensures that a separate Firebase app instance is used for server-side operations
// to avoid conflicts with the main client-side app.
function getClientFirestore(): Firestore {
  const appName = 'server-action-app';
  // Check if the app is already initialized.
  const existingApp = getApps().find(app => app.name === appName);
  const firebaseApp: FirebaseApp = existingApp || initializeApp(firebaseConfig, appName);
  return getFirestore(firebaseApp);
}

const firestore = getClientFirestore();

export async function saveDefect(
  userId: string,
  defectId: string | null,
  data: any
) {
  try {
    if (defectId) {
      const defectRef = doc(
        firestore,
        'users',
        userId,
        'defects',
        defectId
      );
      // Use client SDK's setDoc with merge: true for updates
      setDoc(
        defectRef,
        {
          ...data,
          updatedAt: Timestamp.now(),
        },
        { merge: true }
      )
      .then(() => {
        revalidatePath('/'); // Revalidate after successful write
      })
      .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: defectRef.path,
          operation: 'update',
          requestResourceData: data,
        });
        errorEmitter.emit('permission-error', permissionError);
      });
    } else {
      const defectsCollection = collection(firestore, 'users', userId, 'defects');
      // Use client SDK's addDoc for creation
      addDoc(defectsCollection, {
        ...data,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      })
      .then(() => {
        revalidatePath('/'); // Revalidate after successful write
      })
      .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: defectsCollection.path,
          operation: 'create',
          requestResourceData: data,
        });
        errorEmitter.emit('permission-error', permissionError);
      });
    }
    return { success: true };
  } catch (error) {
    console.error('Error in saveDefect action:', error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: 'Failed to save defect.' };
  }
}

export async function deleteDefect(userId: string, defectId: string) {
  try {
    const defectRef = doc(firestore, 'users', userId, 'defects', defectId);
    deleteDoc(defectRef)
    .then(() => {
      revalidatePath('/'); // Revalidate after successful delete
    })
    .catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: defectRef.path,
        operation: 'delete',
      });
      errorEmitter.emit('permission-error', permissionError);
    });
    return { success: true };
  } catch (error) {
    console.error('Error deleting defect:', error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: 'Failed to delete defect.' };
  }
}
