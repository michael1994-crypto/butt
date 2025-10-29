'use server';

import { getAdminFirestore } from '@/firebase/admin';
import { revalidatePath } from 'next/cache';
import { FieldValue } from 'firebase-admin/firestore';

// This function needs to initialize firebase since it is a server action
// and is not part of the react component tree.
const firestore = getAdminFirestore();

export async function saveDefect(
  userId: string,
  defectId: string | null,
  data: any
) {
  try {
    if (defectId) {
      const defectRef = firestore.collection('users').doc(userId).collection('defects').doc(defectId);
      await defectRef.update({
        ...data,
        updatedAt: FieldValue.serverTimestamp(),
      });
    } else {
      const defectsRef = firestore.collection('users').doc(userId).collection('defects');
      await defectsRef.add({
        ...data,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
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
    const defectRef = firestore.collection('users').doc(userId).collection('defects').doc(defectId);
    await defectRef.delete();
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
