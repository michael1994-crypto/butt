'use server';

import {
  addDocumentNonBlocking,
  deleteDocumentNonBlocking,
  updateDocumentNonBlocking,
} from '@/firebase';
import { collection, doc, serverTimestamp } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

export async function saveDefect(
  userId: string,
  defectId: string | null,
  data: any,
  firestore: any
) {
  try {
    if (defectId) {
      const defectRef = doc(firestore, 'users', userId, 'defects', defectId);
      updateDocumentNonBlocking(defectRef, {
        ...data,
        updatedAt: serverTimestamp(),
      });
    } else {
      const defectsRef = collection(firestore, 'users', userId, 'defects');
      addDocumentNonBlocking(defectsRef, {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    revalidatePath('/'); // Revalidate the homepage to show the new/updated defect
    return { success: true };
  } catch (error) {
    console.error('Error saving defect:', error);
    return { success: false, error: 'Failed to save defect.' };
  }
}

export async function deleteDefect(userId: string, defectId: string, firestore: any) {
    try {
        const defectRef = doc(firestore, 'users', userId, 'defects', defectId);
        deleteDocumentNonBlocking(defectRef);
        revalidatePath('/');
        return { success: true };
    } catch (error) {
        console.error('Error deleting defect: ', error);
        return { success: false, error: 'Failed to delete defect.'};
    }
}
