'use client';
import { useState, useEffect, useMemo } from 'react';
import { useParams, notFound } from 'next/navigation';
import Image from 'next/image';
import {
  Bug,
  Calendar,
  MapPin,
  Printer,
  User,
  Tag,
  ClipboardList,
  Mail,
  Share,
  Loader2,
} from 'lucide-react';
import { format } from 'date-fns';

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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Defect } from '@/lib/types';
import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

export default function ReportPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const firestore = useFirestore();
  const { user } = useUser();

  const [reportGeneratedDate, setReportGeneratedDate] = useState('');
  const [defectReportedDate, setDefectReportedDate] = useState('');

  const defectDocRef = useMemoFirebase(
    () =>
      firestore && user && id
        ? doc(firestore, 'users', user.uid, 'defects', id)
        : null,
    [firestore, user, id]
  );

  const {
    data: defectData,
    isLoading,
    error,
  } = useDoc<Omit<Defect, 'id'>>(defectDocRef);
  
  const defect = useMemo(() => {
    if (!defectData) return null;
    return {
      id: defectDocRef?.id, // Make sure to add the id
      ...defectData,
      createdAtDate: defectData.createdAt ? defectData.createdAt.toDate() : new Date(),
    };
  }, [defectData, defectDocRef]);


  useEffect(() => {
    setReportGeneratedDate(format(new Date(), 'PPp'));
    if (defect?.createdAtDate) {
      setDefectReportedDate(format(defect.createdAtDate, 'PPP p'));
    }
  }, [defect]);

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
  
  if (!defect) {
    notFound();
  }


  const handlePrint = () => {
    window.print();
  };

  const handleEmail = () => {
    if (!defect) return;
    const subject = `Defect Report: ${defect.title}`;
    const body = `View the defect report here: ${window.location.href}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  };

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
        <header className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0 border-b p-6">
          <div className="flex items-center gap-4">
            <ClipboardList className="h-10 w-10 text-primary" />
            <div>
              <h1 className="font-headline text-3xl font-bold">Defect Report</h1>
              <p className="text-muted-foreground">ID: {defect.id}</p>
            </div>
          </div>
          <div className="flex gap-2 no-print">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button>
                  <Share className="mr-2 h-4 w-4" />
                  Share
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handlePrint}>
                  <Printer className="mr-2 h-4 w-4" />
                  Print / Save as PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleEmail}>
                  <Mail className="mr-2 h-4 w-4" />
                  Email Report
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="p-6 md:p-8">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">
                {defect.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 text-sm">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 flex-shrink-0 text-primary" />
                  <div>
                    <p className="font-semibold">Date Reported</p>
                    <p className="text-muted-foreground h-5">
                      {defectReportedDate}
                    </p>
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
                      variant={
                        defect.status === 'Closed' ? 'secondary' : 'default'
                      }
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
        </div>
        <footer className="border-t p-6 text-center text-xs text-muted-foreground h-8">
          <p>
            Report generated by Defect Plus on {reportGeneratedDate}
          </p>
        </footer>
      </main>
    </div>
  );
}
