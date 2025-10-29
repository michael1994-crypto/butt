'use server';

import {
  setDoc,
  addDoc,
  deleteDoc,
  collection,
  doc,
  serverTimestamp,
  Firestore,
  Timestamp,
} from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import { getSdks } from '@/firebase'; // Using client SDK
import { initializeApp } from 'firebase/app';
import { firebaseConfig } from '@/firebase/config';
import { getFirestore } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

// This function initializes a CLIENT-SIDE firestore instance for server actions
// This is necessary to avoid conflicts with the admin SDK in Next.js
function getClientFirestore() {
  // Check if the 'server-action-app' is already initialized
  const serverApp = getSdks(initializeApp(firebaseConfig, 'server-action-app')).firebaseApp;
  return getFirestore(serverApp);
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
          updatedAt: new Date(),
        },
        { merge: true }
      ).catch(async (serverError) => {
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
        createdAt: new Date(),
        updatedAt: new Date(),
      }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: defectsCollection.path,
          operation: 'create',
          requestResourceData: data,
        });
        errorEmitter.emit('permission-error', permissionError);
      });
    }
    revalidatePath('/'); // Revalidate the homepage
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
    deleteDoc(defectRef).catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: defectRef.path,
        operation: 'delete',
      });
      errorEmitter.emit('permission-error', permissionError);
    });
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Error deleting defect:', error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: 'Failed to delete defect.' };
  }
}