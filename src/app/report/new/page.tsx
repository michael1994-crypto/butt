'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  collection,
  doc,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import { useFirestore, useUser } from '@/firebase';
import type { Defect, Report } from '@/lib/types';
import { DefectForm, emptyDefect } from '@/components/defect-form';
import { Button } from '@/components/ui/button';
import { Loader2, Plus, ArrowLeft, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function NewReportPage() {
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const [reportName, setReportName] = useState(
    `New Report - ${new Date().toLocaleDateString()}`
  );
  const [defects, setDefects] = useState<Defect[]>([]);
  const [selectedDefectIndex, setSelectedDefectIndex] = useState<
    number | 'new' | null
  >(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveDefect = async (
    data: Omit<Defect, 'id' | 'createdAt' | 'createdAtDate' | 'imageHint' | 'reportId' | 'updatedAt'>,
    defectId?: string // This will be an index for local state
  ) => {
    const newDefect: Defect = {
      ...data,
      id: defectId || `temp-${Date.now()}`,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      reportId: '', // This will be set when the full report is saved
    };

    if (typeof selectedDefectIndex === 'number') {
      setDefects((prev) =>
        prev.map((d, i) => (i === selectedDefectIndex ? newDefect : d))
      );
    } else {
      setDefects((prev) => [...prev, newDefect]);
    }
    setSelectedDefectIndex(null);
  };

  const handleDeleteDefect = (index: number) => {
    setDefects((prev) => prev.filter((_, i) => i !== index));
    setSelectedDefectIndex(null);
  };

  const handleSaveReport = async () => {
    if (!user || !firestore) return;
    if (defects.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Cannot save empty report',
        description: 'Please add at least one defect.',
      });
      return;
    }
     if (!reportName.trim()) {
      toast({
        variant: 'destructive',
        title: 'Cannot save report without a name',
        description: 'Please provide a name for the report.',
      });
      return;
    }
    setIsSaving(true);
    const batch = writeBatch(firestore);

    // 1. Create the report document
    const reportRef = doc(collection(firestore, 'reports'));
    const defectIds: string[] = [];

    // 2. Create each defect document
    for (const defect of defects) {
      const defectRef = doc(collection(firestore, 'users', user.uid, 'defects'));
      defectIds.push(defectRef.id);
      const defectData: Omit<Defect, 'id' | 'createdAtDate'> = {
        ...defect,
        reportId: reportRef.id, // Link to the new report
        updatedAt: Timestamp.now(),
      };
      batch.set(defectRef, defectData);
    }
    
    const newReport: Omit<Report, 'id'> = {
      reportName: reportName.trim(),
      generationDate: Timestamp.now(),
      defectIds: defectIds,
      ownerId: user.uid,
    };
    batch.set(reportRef, newReport);

    batch.commit().then(() => {
        toast({
            title: 'Report Created!',
            description: 'Your new report has been saved successfully.',
        });
        router.push(`/report/${reportRef.id}/edit`);
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: `reports/${reportRef.id} and associated defects`,
            operation: 'create',
            requestResourceData: { report: newReport, defects: defects }
        });
        errorEmitter.emit('permission-error', permissionError);
    }).finally(() => {
        setIsSaving(false);
    });

  };

  const selectedDefect = useMemo(() => {
    if (typeof selectedDefectIndex === 'number') {
      return defects[selectedDefectIndex];
    }
    return null;
  }, [selectedDefectIndex, defects]);

  if (selectedDefectIndex !== null) {
    return (
      <div className="p-4 sm:p-8">
        <Button
          variant="ghost"
          onClick={() => setSelectedDefectIndex(null)}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Report Draft
        </Button>
        <DefectForm
          defect={selectedDefect}
          onSave={(data) => {
            if (typeof selectedDefectIndex === 'number') {
              handleSaveDefect(data, defects[selectedDefectIndex].id);
            } else {
              handleSaveDefect(data);
            }
          }}
          onCancel={() => setSelectedDefectIndex(null)}
          onDelete={() => {
            if (typeof selectedDefectIndex === 'number') {
              handleDeleteDefect(selectedDefectIndex);
            }
          }}
          isSaving={false} // Individual defect saving is local
        />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8">
      <div className="flex justify-between items-start sm:items-center mb-6 flex-col sm:flex-row gap-4">
        <div>
            <h1 className="font-headline text-3xl font-bold">Create New Report</h1>
            <div className="mt-4">
                <Label htmlFor="reportName">Report Name</Label>
                <Input 
                    id="reportName"
                    value={reportName}
                    onChange={(e) => setReportName(e.target.value)}
                    className="max-w-sm"
                />
            </div>
        </div>
        <div className="flex gap-2 self-end sm:self-center">
          <Button onClick={() => setSelectedDefectIndex('new')}>
            <Plus className="mr-2 h-4 w-4" /> Add Defect
          </Button>
          <Button onClick={handleSaveReport} disabled={isSaving}>
            {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Report
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {defects.map((defect, index) => (
          <div
            key={defect.id}
            className="border p-4 rounded-lg cursor-pointer hover:border-primary"
            onClick={() => setSelectedDefectIndex(index)}
          >
            <h3 className="font-bold">{defect.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {defect.description}
            </p>
          </div>
        ))}
        {defects.length === 0 && (
          <div className="col-span-full text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
            <p>No defects added yet.</p>
            <Button variant="link" onClick={() => setSelectedDefectIndex('new')}>
              Add the first defect to this report.
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
