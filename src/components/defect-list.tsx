'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { format } from 'date-fns';
import type { Defect } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { SeverityBadge } from '@/components/severity-badge';
import Image from 'next/image';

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
    <Link href={`/defect/${defect.id}`} className="block" prefetch={true}>
      <Card
        className={cn(
          'cursor-pointer transition-all duration-200 hover:shadow-md',
          isSelected
            ? 'border-primary ring-2 ring-primary/50'
            : 'border-transparent hover:border-border'
        )}
      >
        <div className="flex items-start gap-4 p-4">
          <Image
            src={defect.image}
            alt={defect.title}
            width={100}
            height={75}
            className="rounded-md object-cover aspect-[4/3]"
            data-ai-hint={defect.imageHint}
          />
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
