'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bug, Plus } from 'lucide-react';
import type { Defect } from '@/lib/types';
import { initialDefects } from '@/lib/data';
import { DefectList } from '@/components/defect-list';
import { Button } from '@/components/ui/button';

export function Dashboard() {
  // In a real app, this data would likely be managed by a global state manager or fetched on the server.
  // For this example, we're keeping it simple.
  const [defects] = useState<Defect[]>(initialDefects);

  return (
    <div className="flex h-dvh w-full flex-col font-body text-foreground">
      <header className="flex h-16 shrink-0 items-center justify-between border-b bg-card px-6 shadow-sm">
        <div className="flex items-center gap-3">
          <Bug className="h-8 w-8 text-primary" />
          <h1 className="font-headline text-2xl font-bold">
            <Link href="/">Defect Reporter Pro</Link>
          </h1>
        </div>
        <Button asChild variant="default">
          <Link href="/defect/new">
            <Plus className="mr-2 h-4 w-4" /> New Defect
          </Link>
        </Button>
      </header>
      <main className="grid flex-1 grid-cols-1 overflow-hidden">
        <DefectList defects={defects} />
      </main>
    </div>
  );
}
