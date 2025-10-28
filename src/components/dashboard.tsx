'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { Bug, Plus, Upload, Download } from 'lucide-react';
import type { Defect } from '@/lib/types';
import { initialDefects } from '@/lib/data';
import { DefectList } from '@/components/defect-list';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export function Dashboard() {
  // In a real app, this data would likely be managed by a global state manager or fetched on the server.
  const [defects, setDefects] = useState<Defect[]>(initialDefects);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleBackup = () => {
    try {
      // The `replacer` function correctly handles converting Date objects to ISO strings
      const backupData = JSON.stringify(defects, (key, value) => {
        if (key === 'createdAt' && value) {
          return new Date(value).toISOString();
        }
        return value;
      }, 2);
      const blob = new Blob([backupData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `defects-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast({
        title: 'Backup Successful',
        description: 'Your defects data has been downloaded.',
      });
    } catch (error) {
      console.error('Backup failed:', error);
      toast({
        variant: 'destructive',
        title: 'Backup Failed',
        description: 'Could not create a backup file.',
      });
    }
  };

  const handleRestore = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') {
          throw new Error('File is not valid text.');
        }
        // The `reviver` function correctly handles converting ISO strings back to Date objects
        const restoredDefects: Defect[] = JSON.parse(text, (key, value) => {
           if (key === 'createdAt' && typeof value === 'string') {
            return new Date(value);
          }
          return value;
        });

        // Basic validation
        if (!Array.isArray(restoredDefects) || !restoredDefects.every(d => d.id && d.title)) {
           throw new Error("Invalid backup file format.");
        }
        
        initialDefects.length = 0; // Clear the original array
        initialDefects.push(...restoredDefects); // Push new items
        setDefects([...initialDefects]); // Update state to trigger re-render
        
        toast({
          title: 'Restore Successful',
          description: `Successfully restored ${restoredDefects.length} defects.`,
        });
      } catch (error) {
         console.error('Restore failed:', error);
        toast({
          variant: 'destructive',
          title: 'Restore Failed',
          description: 'The selected file is not a valid backup.',
        });
      } finally {
        // Reset file input to allow re-uploading the same file
        if(fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex h-dvh w-full flex-col font-body text-foreground">
      <header className="flex h-16 shrink-0 items-center justify-between border-b bg-card px-6 shadow-sm">
        <div className="flex items-center gap-3">
          <Bug className="h-8 w-8 text-primary" />
          <h1 className="font-headline text-2xl font-bold">
            <Link href="/">Defect Reporter Pro</Link>
          </h1>
        </div>
        <div className="flex items-center gap-2">
           <input
            type="file"
            ref={fileInputRef}
            onChange={handleRestore}
            className="hidden"
            accept="application/json"
          />
          <Button variant="outline" onClick={handleBackup}>
            <Download className="mr-2 h-4 w-4" /> Backup Data
          </Button>
           <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="mr-2 h-4 w-4" /> Restore Data
          </Button>
          <Button asChild variant="default">
            <Link href="/defect/new">
              <Plus className="mr-2 h-4 w-4" /> New Defect
            </Link>
          </Button>
        </div>
      </header>
      <main className="grid flex-1 grid-cols-1 overflow-hidden">
        <DefectList defects={defects} />
      </main>
    </div>
  );
}
