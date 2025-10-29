'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import { useParams, notFound, useRouter } from 'next/navigation';
import { useFirestore, useUser, useMemoFirebase, useDoc, useCollection } from '@/firebase';
import {
  doc,
  setDoc,
  addDoc,
  deleteDoc,
  collection,
  Timestamp,
  writeBatch,
  query,
  where,
} from 'firebase/firestore';
import { Loader2, Plus, ArrowLeft, File, Download, Share, Home, MoreVertical, Pencil, Save, Mail, X } from 'lucide-react';
import { DefectForm, emptyDefect } from '@/components/defect-form';
import type { Defect, Report } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { SeverityBadge } from '@/components/severity-badge';
import { Input } from '@/components/ui/input';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';


function ReportEditor() {
  const { id: reportId } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const [selectedDefectId, setSelectedDefectId] = useState<string | 'new' | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isReportNameEditing, setIsReportNameEditing] = useState(false);
  const [reportName, setReportName] = useState('');
  const [pageUrl, setPageUrl] = useState('');

  useEffect(() => {
    // This will only run on the client, after hydration
    setPageUrl(window.location.href.replace('/edit', ''));
  }, []);

  const reportDocRef = useMemoFirebase(
    () => (firestore && reportId ? doc(firestore, 'reports', reportId) : null),
    [firestore, reportId]
  );

  const {
    data: reportData,
    isLoading: isReportLoading,
    error: reportError,
  } = useDoc<Report>(reportDocRef);
  
  useEffect(() => {
    if (reportData) {
      setReportName(reportData.reportName);
    }
  }, [reportData]);
  
  const defectsCollectionRef = useMemoFirebase(
    () => (firestore && user ? collection(firestore, 'users', user.uid, 'defects') : null),
    [firestore, user]
  );

  const defectsQuery = useMemoFirebase(
    () => (defectsCollectionRef ? query(defectsCollectionRef, where('reportId', '==', reportId)) : null),
    [defectsCollectionRef, reportId]
  );
  
  const { data: defectsData, isLoading: areDefectsLoading } = useCollection<Defect>(defectsQuery);

  const defects = useMemo(() => {
    if (!defectsData) return [];
    return defectsData.map(d => ({
      ...d,
      createdAtDate: d.createdAt ? d.createdAt.toDate() : new Date(),
    }));
  }, [defectsData]);
  
  const selectedDefect = useMemo(() => {
    if (selectedDefectId === 'new' || !selectedDefectId) return null;
    return defects.find(d => d.id === selectedDefectId) || null;
  }, [selectedDefectId, defects]);

  const handleSaveDefect = (
    data: Omit<Defect, 'id' | 'createdAt' | 'createdAtDate' | 'imageHint' | 'reportId' | 'updatedAt'>,
    defectId?: string
  ) => {
    if (!user || !firestore || !reportId || !reportDocRef) return;

    setIsSaving(true);
    
    const batch = writeBatch(firestore);
    let newDefectId = defectId;
    let operationType: 'create' | 'update' = 'update';
    
    const defectData: Omit<Defect, 'id' | 'createdAtDate'> = {
        ...data,
        reportId: reportId,
        updatedAt: Timestamp.now(),
        createdAt: selectedDefect?.createdAt || Timestamp.now(),
    };

    let defectDocRef;
    if (defectId) {
        // Update existing defect
        defectDocRef = doc(firestore, 'users', user.uid, 'defects', defectId);
        batch.set(defectDocRef, defectData, { merge: true });
    } else {
        // Create new defect
        operationType = 'create';
        const newRef = doc(collection(firestore, 'users', user.uid, 'defects'));
        newDefectId = newRef.id;
        defectDocRef = newRef;
        batch.set(defectDocRef, { ...defectData, createdAt: Timestamp.now() });
    }
    
    // Update report's defectIds array
    if (newDefectId && !reportData?.defectIds.includes(newDefectId)) {
        const updatedDefectIds = [...(reportData?.defectIds || []), newDefectId];
        batch.update(reportDocRef, { defectIds: updatedDefectIds });
    }

    batch.commit().then(() => {
        toast({
            title: `Defect ${defectId ? 'updated' : 'added'}!`,
        });
        setSelectedDefectId(null);
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: `reports/${reportId} and associated defect`,
            operation: operationType,
            requestResourceData: defectData
        });
        errorEmitter.emit('permission-error', permissionError);
    }).finally(() => {
        setIsSaving(false);
    });
  };

  const handleDeleteDefect = (defectId: string) => {
    if (!user || !firestore || !reportDocRef) return;
    const batch = writeBatch(firestore);
    const defectRefToDelete = doc(firestore, 'users', user.uid, 'defects', defectId);
    batch.delete(defectRefToDelete);

    // Remove from report's defectIds array
    const updatedDefectIds = reportData?.defectIds.filter(id => id !== defectId);
    batch.update(reportDocRef, { defectIds: updatedDefectIds });
    
    batch.commit().then(() => {
        toast({
            title: 'Defect Deleted',
        });
        setSelectedDefectId(null);
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: defectRefToDelete.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
    });
  };
  
  const handleSaveReportName = () => {
    if (!reportDocRef || !reportName.trim()) {
        toast({ variant: 'destructive', title: 'Report name cannot be empty' });
        return;
    }
    setDoc(reportDocRef, { reportName }, { merge: true }).then(() => {
        toast({ title: 'Report name updated!' });
        setIsReportNameEditing(false);
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: reportDocRef.path,
            operation: 'update',
            requestResourceData: { reportName }
        });
        errorEmitter.emit('permission-error', permissionError);
    });
  };


  if (isReportLoading || areDefectsLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!reportData) {
    notFound();
  }

  if (selectedDefectId) {
    return (
      <div className="p-4 sm:p-8">
        <Button variant="ghost" onClick={() => setSelectedDefectId(null)} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Report
        </Button>
        <DefectForm 
          defect={selectedDefect}
          onSave={handleSaveDefect}
          onCancel={() => setSelectedDefectId(null)}
          onDelete={handleDeleteDefect}
          isSaving={isSaving}
        />
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-8">
      <div className="flex justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex-grow">
          {isReportNameEditing ? (
             <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
                <Input 
                    value={reportName} 
                    onChange={e => setReportName(e.target.value)} 
                    className="font-headline text-3xl font-bold h-14 flex-grow" 
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveReportName()}
                    autoFocus
                />
                <div className="flex gap-2">
                    <Button onClick={handleSaveReportName} size="icon" aria-label="Save report name"><Save className="h-5 w-5" /></Button>
                    <Button variant="ghost" size="icon" aria-label="Cancel editing report name" onClick={() => { setIsReportNameEditing(false); setReportName(reportData.reportName); }}>
                        <X className="h-5 w-5" />
                    </Button>
                </div>
             </div>
          ) : (
            <div className="flex items-center gap-2 group">
                <h1 className="font-headline text-3xl font-bold break-words min-w-0">
                    {reportData.reportName}
                </h1>
                <Button variant="ghost" size="icon" onClick={() => setIsReportNameEditing(true)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Pencil className="h-5 w-5" />
                </Button>
            </div>
          )}
          <p className="text-muted-foreground mt-1">Editing Report</p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
            <Button onClick={() => setSelectedDefectId('new')}>
                <Plus className="mr-2 h-4 w-4" /> Add Defect
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/report/${reportId}`}>
                    <File className="mr-2 h-4 w-4" />
                    Preview Report
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/">
                    <Home className="mr-2 h-4 w-4" />
                    Return to Dashboard
                  </Link>
                </DropdownMenuItem>
                 <DropdownMenuItem asChild>
                  <a
                    href={`mailto:?subject=${encodeURIComponent(
                      `Defect Report: ${reportData.reportName}`
                    )}&body=${encodeURIComponent(
                      `Link to report: ${pageUrl}`
                    )}`}
                  >
                    <Mail className="mr-2 h-4 w-4" />
                    Email Report
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {defects.map(defect => (
          <Card key={defect.id} className="cursor-pointer hover:border-primary" onClick={() => setSelectedDefectId(defect.id)}>
            <CardHeader>
              {defect.image && <Image src={defect.image} alt={defect.title} width={400} height={300} className="rounded-t-lg object-cover aspect-[4/3]" />}
              <CardTitle>{defect.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <SeverityBadge severity={defect.severity} />
              <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{defect.description}</p>
            </CardContent>
          </Card>
        ))}
         {defects.length === 0 && (
            <div className="col-span-full text-center py-16 text-muted-foreground">
                <p>No defects yet.</p>
                <Button variant="link" onClick={() => setSelectedDefectId('new')}>Add the first defect to this report.</Button>
            </div>
         )}
      </div>

    </div>
  );
}


export default function EditReportPage() {
  const { user, isUserLoading } = useUser();

  if (isUserLoading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4">Authenticating user...</p>
      </div>
    );
  }

  if (user) {
    return <ReportEditor />;
  }

  return (
    <div className="flex h-dvh items-center justify-center">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="ml-4">Preparing editor...</p>
    </div>
  );
}
