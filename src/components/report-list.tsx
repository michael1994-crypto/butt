'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { format } from 'date-fns';
import type { Report } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Card, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileText, PlusCircle } from 'lucide-react';

interface ReportListProps {
  reports: (Report & { generationDateDate: Date })[];
}

function ReportListItem({
  report,
  isSelected,
}: {
  report: Report & { generationDateDate: Date };
  isSelected: boolean;
}) {
  const [formattedDate, setFormattedDate] = useState('');

  useEffect(() => {
    if (report.generationDateDate) {
      setFormattedDate(format(report.generationDateDate, 'PPP'));
    }
  }, [report.generationDateDate]);

  return (
    <Link href={`/report/${report.id}/edit`} className="block">
      <Card
        className={cn(
          'transition-all duration-200 hover:border-primary/50',
          isSelected
            ? 'border-primary ring-2 ring-primary/50'
            : 'border-transparent'
        )}
      >
        <div className="flex items-start gap-4 p-4">
          <div className="flex h-[75px] w-[100px] items-center justify-center rounded-md bg-muted aspect-[4/3]">
            <FileText className="h-8 w-8 text-muted-foreground" />
          </div>
          <div className="flex-1">
            <CardTitle className="font-headline text-base leading-tight">
              {report.reportName}
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1 h-4">
              {formattedDate}
            </p>
             <p className="text-xs text-muted-foreground mt-2">
              {report.defectIds?.length || 0} defect(s)
            </p>
          </div>
        </div>
      </Card>
    </Link>
  );
}

export function ReportList({ reports }: ReportListProps) {
  const pathname = usePathname();
  const selectedReportId = pathname.startsWith('/report/')
    ? pathname.split('/')[2]
    : null;

  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {reports.length === 0 ? (
            <div className="flex h-full min-h-[300px] items-center justify-center text-center text-muted-foreground">
              <p>
                No reports created yet.
                <br />
                Click 'New Report' to start.
              </p>
            </div>
          ) : (
            reports.map((report) => (
              <ReportListItem
                key={report.id}
                report={report}
                isSelected={selectedReportId === report.id}
              />
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
