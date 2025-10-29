'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { format } from 'date-fns';
import type { Defect } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Card, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SeverityBadge } from '@/components/severity-badge';
import { ClipboardList } from 'lucide-react';

interface DefectListProps {
  defects: (Defect & { createdAtDate: Date })[];
}

function DefectListItem({
  defect,
  isSelected,
}: {
  defect: Defect & { createdAtDate: Date };
  isSelected: boolean;
}) {
  const [formattedDate, setFormattedDate] = useState('');

  useEffect(() => {
    if (defect.createdAtDate) {
      setFormattedDate(format(defect.createdAtDate, 'PPP'));
    }
  }, [defect.createdAtDate]);

  return (
    <Link href={`/defect/${defect.id}`} className="block">
      <Card
        className={cn(
          'transition-all duration-200 hover:border-primary/50',
          isSelected
            ? 'border-primary ring-2 ring-primary/50'
            : 'border-transparent'
        )}
      >
        <div className="flex items-start gap-4 p-4">
          {defect.image ? (
            <Image
              src={defect.image}
              alt={defect.title}
              width={100}
              height={75}
              className="rounded-md object-cover aspect-[4/3]"
              data-ai-hint={defect.imageHint}
            />
          ) : (
            <div className="flex h-[75px] w-[100px] items-center justify-center rounded-md bg-muted aspect-[4/3]">
              <ClipboardList className="h-8 w-8 text-muted-foreground" />
            </div>
          )}
          <div className="flex-1">
            <CardTitle className="font-headline text-base leading-tight">
              {defect.title}
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1 h-4">
              {formattedDate}
            </p>
            <div className="mt-2">
              <SeverityBadge severity={defect.severity} />
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}

export function DefectList({ defects }: DefectListProps) {
  const pathname = usePathname();
  const selectedDefectId = pathname.startsWith('/defect/')
    ? pathname.split('/')[2]
    : null;

  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {defects.length === 0 ? (
            <div className="flex h-full min-h-[300px] items-center justify-center text-center text-muted-foreground">
              <p>
                No defects reported yet.
                <br />
                Click 'New Defect' to start.
              </p>
            </div>
          ) : (
            defects.map((defect) => (
              <DefectListItem
                key={defect.id}
                defect={defect}
                isSelected={selectedDefectId === defect.id}
              />
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
