'use server';

import { initializeFirebase } from '@/firebase';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

// This function needs to initialize firebase since it is a server action
// and is not part of the react component tree.
const { firestore } = initializeFirebase();

export async function saveDefect(
  userId: string,
  defectId: string | null,
  data: any
) {
  try {
    if (defectId) {
      const defectRef = doc(firestore, 'users', userId, 'defects', defectId);
      await updateDoc(defectRef, {
        ...data,
        updatedAt: serverTimestamp(),
      });
    } else {
      const defectsRef = collection(firestore, 'users', userId, 'defects');
      await addDoc(defectsRef, {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    revalidatePath('/'); // Revalidate the homepage to show the new/updated defect
    return { success: true };
  } catch (error) {
    console.error('Error saving defect:', error);
    if (error instanceof Error) {
        return { success: false, error: error.message };
    }
    return { success: false, error: 'Failed to save defect.' };
  }
}

export async function deleteDefect(userId: string, defectId: string) {
  try {
    const defectRef = doc(firestore, 'users', userId, 'defects', defectId);
    await deleteDoc(defectRef);
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    console.error('Error deleting defect: ', error);
     if (error instanceof Error) {
        return { success: false, error: error.message };
    }
    return { success: false, error: 'Failed to delete defect.' };
  }
}
