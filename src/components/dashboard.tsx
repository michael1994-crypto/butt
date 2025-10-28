'use client';

import { useState } from 'react';
import { Bug, Plus } from 'lucide-react';
import type { Defect } from '@/lib/types';
import { initialDefects } from '@/lib/data';
import { DefectList } from '@/components/defect-list';
import { DefectForm } from '@/components/defect-form';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function Dashboard() {
  const [defects, setDefects] = useState<Defect[]>(initialDefects);
  const [selectedDefectId, setSelectedDefectId] = useState<string | null>(
    initialDefects[0]?.id ?? null
  );
  const [isAddingNew, setIsAddingNew] = useState(false);

  const handleAddNewClick = () => {
    setIsAddingNew(true);
    setSelectedDefectId(null);
  };

  const handleSelectDefect = (id: string) => {
    setIsAddingNew(false);
    setSelectedDefectId(id);
  };

  const handleCancel = () => {
    setIsAddingNew(false);
    // If no defect was selected before, select the first one.
    if (!selectedDefectId && defects.length > 0) {
      setSelectedDefectId(defects[0].id);
    } else if (defects.length === 0) {
      setSelectedDefectId(null);
    }
  };

  const handleSave = (defectData: Omit<Defect, 'id' | 'createdAt'>) => {
    if (isAddingNew) {
      const placeholder = PlaceHolderImages.find((i) => i.id === 'new-defect-placeholder');
      const newDefect: Defect = {
        ...defectData,
        id: `DEF-${String(Date.now()).slice(-4)}`,
        createdAt: new Date(),
        image:
          defectData.image || (placeholder?.imageUrl ?? ''),
        imageHint: defectData.image
          ? 'custom image'
          : (placeholder?.imageHint ?? 'construction tools'),
      };
      const newDefects = [newDefect, ...defects];
      setDefects(newDefects);
      setIsAddingNew(false);
      setSelectedDefectId(newDefect.id);
    } else if (selectedDefectId) {
      const updatedDefects = defects.map((d) =>
        d.id === selectedDefectId
          ? { ...d, ...defectData, id: d.id, createdAt: d.createdAt }
          : d
      );
      setDefects(updatedDefects);
    }
  };

  const handleDelete = (id: string) => {
    const newDefects = defects.filter((d) => d.id !== id);
    setDefects(newDefects);

    if (selectedDefectId === id) {
      setSelectedDefectId(newDefects[0]?.id ?? null);
      setIsAddingNew(false);
    }
  };

  const selectedDefect = defects.find((d) => d.id === selectedDefectId);

  return (
    <div className="flex h-dvh w-full flex-col font-body text-foreground">
      <header className="flex h-16 shrink-0 items-center justify-between border-b bg-card px-6 shadow-sm">
        <div className="flex items-center gap-3">
          <Bug className="h-8 w-8 text-primary" />
          <h1 className="font-headline text-2xl font-bold">
            Defect Reporter Pro
          </h1>
        </div>
        <Button onClick={handleAddNewClick} variant="default">
          <Plus className="mr-2 h-4 w-4" /> New Defect
        </Button>
      </header>
      <main className="grid flex-1 grid-cols-1 overflow-hidden md:grid-cols-[350px_1fr] lg:grid-cols-[400px_1fr]">
        <DefectList
          defects={defects}
          selectedDefectId={selectedDefectId}
          onSelectDefect={handleSelectDefect}
        />
        <div className="flex flex-col overflow-y-auto bg-background p-4 sm:p-6 md:p-8">
          {selectedDefect || isAddingNew ? (
            <DefectForm
              defect={selectedDefect}
              onSave={handleSave}
              onCancel={handleCancel}
              isAddingNew={isAddingNew}
              onDelete={handleDelete}
            />
          ) : (
            <div className="flex h-full items-center justify-center rounded-lg border-2 border-dashed bg-muted/50">
              <div className="text-center">
                <p className="font-headline text-lg font-medium">
                  No Defect Selected
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Select a defect from the list to view its details
                  <br /> or create a new one.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
