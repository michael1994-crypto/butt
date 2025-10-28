'use client';

import { useState, useEffect } from 'react';
import { useRouter, notFound, useParams } from 'next/navigation';

import type { Defect } from '@/lib/types';
import { initialDefects } from '@/lib/data';
import { DefectForm } from '@/components/defect-form';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function DefectPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [defect, setDefect] = useState<Defect | null | undefined>(undefined);
  const isAddingNew = id === 'new';

  useEffect(() => {
    if (!isAddingNew) {
      // In a real app, you'd fetch this from a database.
      const foundDefect = initialDefects.find((d) => d.id === id);
      setDefect(foundDefect);
    } else {
      setDefect(null); // Explicitly set to null for new defect
    }
  }, [id, isAddingNew]);

  const handleSave = (defectData: Omit<Defect, 'id' | 'createdAt'>) => {
    if (isAddingNew) {
      const placeholder = PlaceHolderImages.find((i) => i.id === 'new-defect-placeholder');
      const newDefect: Defect = {
        ...defectData,
        id: `DEF-${String(Date.now()).slice(-4)}`,
        createdAt: new Date(),
        image:
          defectData.image || (placeholder?.imageUrl ?? ''),
        imageHint: defectData.image
          ? 'custom image'
          : (placeholder?.imageHint ?? 'construction tools'),
      };
      // In a real app, you'd save this to a database
      initialDefects.unshift(newDefect);
      router.push(`/defect/${newDefect.id}`);
    } else if (defect) {
      const defectIndex = initialDefects.findIndex((d) => d.id === defect.id);
      if (defectIndex !== -1) {
        const updatedDefect = { ...initialDefects[defectIndex], ...defectData };
        initialDefects[defectIndex] = updatedDefect;
         setDefect(updatedDefect);
      }
       router.refresh();
    }
  };

  const handleDelete = (id: string) => {
    const defectIndex = initialDefects.findIndex((d) => d.id === id);
    if (defectIndex !== -1) {
      initialDefects.splice(defectIndex, 1);
    }
    router.push('/');
  };

  const handleCancel = () => {
    router.back();
  };

  // Loading state
  if (defect === undefined) {
    return (
      <div className="flex h-full items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  // Not found state
  if (!isAddingNew && !defect) {
    notFound();
  }

  return (
    <div className="flex flex-col overflow-y-auto bg-background p-4 sm:p-6 md:p-8">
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
