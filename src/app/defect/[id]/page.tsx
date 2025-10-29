'use client';

import { useMemo } from 'react';
import { useParams, notFound, useRouter } from 'next/navigation';
import { useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { DefectForm } from '@/components/defect-form';
import type { Defect } from '@/lib/types';
import { saveDefect, deleteDefect } from '@/app/defect/actions';
import { useToast } from '@/hooks/use-toast';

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
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'You must be logged in to save a defect.',
      });
      return;
    }
    
    const result = await saveDefect(user.uid, isAddingNew ? null : id, data);

    if (result.success) {
      toast({
        title: 'Success!',
        description: `Defect has been ${isAddingNew ? 'created' : 'updated'}.`,
      });
      router.push('/');
      router.refresh();
    } else {
       toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: result.error,
      });
    }
  };

  const handleDelete = async (defectId: string) => {
    if (!user) return;
    const result = await deleteDefect(user.uid, defectId);
    if(result.success) {
      toast({
        title: 'Defect Deleted',
        description: 'The defect has been successfully removed.',
      });
      router.push('/');
    } else {
      toast({
        variant: 'destructive',
        title: 'Error Deleting',
        description: result.error,
      });
    }
  }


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

    // For new defects, we don't need to wait for the user to be loaded
    // as we are not fetching any data.
    if (id === 'new') {
        return <DefectEditor />;
    }

    // For existing defects, we wait for the user session to load.
    if (isUserLoading) {
        return (
            <div className="flex h-dvh items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="ml-4">Authenticating user...</p>
            </div>
        );
    }
    
    // If the user is not loaded and we are not creating a new defect, it's an issue.
    // However, if the user is loaded, DefectEditor can proceed.
    // If user is null after loading, DefectEditor's internal logic will handle it if needed.
    return <DefectEditor />;
}
