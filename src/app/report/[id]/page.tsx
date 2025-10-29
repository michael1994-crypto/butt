'use client';
import { useState, useEffect, useMemo } from 'react';
import { useParams, notFound } from 'next/navigation';
import Image from 'next/image';
import {
  Bug,
  Calendar,
  MapPin,
  User,
  Tag,
  ClipboardList,
  Loader2,
  PlusCircle,
  Home,
  MoreVertical,
  Pencil,
  Printer,
  Mail,
} from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { SeverityBadge } from '@/components/severity-badge';
import { Badge } from '@/components/ui/badge';
import type { Defect, Report } from '@/lib/types';
import {
  useDoc,
  useFirestore,
  useUser,
  useMemoFirebase,
  useCollection,
} from '@/firebase';
import { doc, collection, query, where } from 'firebase/firestore';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

function DefectItem({
  defect,
}: {
  defect: Defect & { createdAtDate?: Date };
}) {
  const [defectReportedDate, setDefectReportedDate] = useState('');
  useEffect(() => {
    if (defect?.createdAtDate) {
      setDefectReportedDate(format(defect.createdAtDate, 'PPP p'));
    }
  }, [defect]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">{defect.title}</CardTitle>
      </CardHeader>
      <CardContent>
        {defect.image && (
          <div className="mb-6">
            <Image
              src={defect.image}
              alt={defect.title}
              width={800}
              height={600}
              className="w-full rounded-lg object-cover"
              data-ai-hint={defect.imageHint}
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 text-sm sm:grid-cols-2 md:grid-cols-3">
          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 flex-shrink-0 text-primary" />
            <div>
              <p className="font-semibold">Date Reported</p>
              <p className="text-muted-foreground h-5">{defectReportedDate}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 flex-shrink-0 text-primary" />
            <div>
              <p className="font-semibold">Location</p>
              <p className="text-muted-foreground">{defect.location}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <User className="h-5 w-5 flex-shrink-0 text-primary" />
            <div>
              <p className="font-semibold">Assignee</p>
              <p className="text-muted-foreground">
                {defect.assignee || 'Unassigned'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ClipboardList className="h-5 w-5 flex-shrink-0 text-primary" />
            <div>
              <p className="font-semibold">Status</p>
              <Badge
                variant={defect.status === 'Closed' ? 'secondary' : 'default'}
              >
                {defect.status}
              </Badge>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="pt-0.5">
              <SeverityBadge severity={defect.severity} />
            </div>
  
          </div>
        </div>

        <Separator className="my-8" />

        <div>
          <h3 className="font-headline text-xl font-semibold mb-4">
            Description
          </h3>
          <p className="text-base leading-relaxed text-foreground/80">
            {defect.description}
          </p>
        </div>

        {defect.categories && defect.categories.length > 0 && (
          <>
            <Separator className="my-8" />
            <div>
              <h3 className="font-headline text-xl font-semibold mb-4">
                Categories
              </h3>
              <div className="flex flex-wrap gap-2">
                {defect.categories.map((cat) => (
                  <Badge key={cat} variant="outline">
                    {cat}
                  </Badge>
                ))}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function ReportPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const firestore = useFirestore();
  const { user } = useUser();

  const [reportGeneratedDate, setReportGeneratedDate] = useState('');
  const [pageUrl, setPageUrl] = useState('');

  useEffect(() => {
    // This will only run on the client, after hydration
    setPageUrl(window.location.href);
  }, []);

  const reportDocRef = useMemoFirebase(
    () => (firestore && id ? doc(firestore, 'reports', id) : null),
    [firestore, id]
  );

  const {
    data: reportData,
    isLoading: isReportLoading,
    error: reportError,
  } = useDoc<Report>(reportDocRef);

  const defectsCollectionRef = useMemoFirebase(
    () => (user && firestore ? collection(firestore, 'users', user.uid, 'defects') : null),
    [user, firestore]
  );
  
  const defectsQuery = useMemoFirebase(
    () => (defectsCollectionRef && id ? query(defectsCollectionRef, where('reportId', '==', id)) : null),
    [defectsCollectionRef, id]
  );
  
  const { data: defectsData, isLoading: areDefectsLoading, error: defectsError } = useCollection<Omit<Defect, 'id'>>(defectsQuery);

  const defects = useMemo(() => {
    if (!defectsData) return [];
    return defectsData.map(defect => ({
      ...defect,
      createdAtDate: defect.createdAt ? defect.createdAt.toDate() : new Date(),
    }));
  }, [defectsData]);

  useEffect(() => {
    if (reportData) {
      setReportGeneratedDate(
        format(reportData.generationDate.toDate(), 'PPp')
      );
    } else {
      setReportGeneratedDate(format(new Date(), 'PPp'));
    }
  }, [reportData]);

  const isLoading = isReportLoading || areDefectsLoading;
  const error = reportError || defectsError;

  if (isLoading || !user) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-dvh items-center justify-center text-destructive">
        <p>Error loading report: {error.message}</p>
      </div>
    );
  }

  if (!reportData) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <style>{`
        @media print {
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
           main {
            margin: 0;
            padding: 0;
            box-shadow: none;
            border: none;
          }
        }
      `}</style>
      <main className="mx-auto max-w-4xl rounded-lg border bg-card shadow-lg">
        <header className="flex flex-col items-start gap-4 border-b p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-0">
          <div className="flex items-center gap-4">
            <ClipboardList className="h-10 w-10 text-primary" />
            <div>
              <h1 className="font-headline text-3xl font-bold">
                {reportData.reportName}
              </h1>
              <p className="text-muted-foreground">ID: {reportData.id}</p>
            </div>
          </div>
          <div className="no-print">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => window.print()}>
                  <Printer className="mr-2 h-4 w-4" />
                  Print / Save as PDF
                </DropdownMenuItem>
                 <DropdownMenuItem asChild>
                  <a
                    href={`mailto:?subject=${encodeURIComponent(
                      `Defect Report: ${reportData.reportName}`
                    )}&body=${encodeURIComponent(
                      `Please see the defect report here:\n\n${pageUrl}\n\nTo share as a PDF, please use the 'Print / Save as PDF' option and attach the file to this email.`
                    )}`}
                  >
                    <Mail className="mr-2 h-4 w-4" />
                    Email Report
                  </a>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                   <Link href={`/report/${id}/edit`}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit Report
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                   <Link href="/">
                    <Home className="mr-2 h-4 w-4" />
                    Return to Dashboard
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="space-y-8 p-6 md:p-8">
          {defects.map((defect) => (
            <DefectItem key={defect.id} defect={defect} />
          ))}
           {defects.length === 0 && (
              <div className="text-center text-muted-foreground py-16">
                <p>No defects have been added to this report yet.</p>
                 <Button asChild variant="link">
                   <Link href={`/report/${id}/edit`}>Add the first defect</Link>
                 </Button>
              </div>
           )}
        </div>
        <footer className="border-t p-6 text-center text-xs text-muted-foreground h-8">
          <p>Report generated by Defect Plus on {reportGeneratedDate}</p>
        </footer>
      </main>
    </div>
  );
}
