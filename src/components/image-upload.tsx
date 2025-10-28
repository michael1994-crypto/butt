'use client';

import { useState, useRef, type DragEvent, useEffect } from 'react';
import Image from 'next/image';
import { FileUp, Upload } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface ImageUploadProps {
  onImageSelect: (dataUrl: string) => void;
  initialImage?: string | null;
}

export function ImageUpload({ onImageSelect, initialImage }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(initialImage);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setImagePreview(initialImage);
  }, [initialImage]);

  const handleFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setImagePreview(result);
        onImageSelect(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const placeholder = PlaceHolderImages.find(i => i.id === 'new-defect-placeholder')!;

  return (
    <Card
      className={cn(
        'relative aspect-[16/9] w-full cursor-pointer overflow-hidden border-2 border-dashed transition-all',
        isDragging ? 'border-primary bg-primary/10' : 'border-border',
        imagePreview && 'border-solid'
      )}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={onFileInputChange}
        className="hidden"
        accept="image/*"
      />
      {imagePreview ? (
        <Image
          src={imagePreview}
          alt="Defect preview"
          fill
          className="object-cover"
          data-ai-hint="defect image"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center text-center text-muted-foreground">
          <Upload className="h-10 w-10" />
          <p className="mt-4 font-semibold">
            Drag & drop an image here, or click to select
          </p>
          <p className="text-sm">PNG, JPG, GIF up to 5MB</p>
        </div>
      )}
      <div
        className={cn(
          'pointer-events-none absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition-opacity',
          isDragging && 'opacity-100'
        )}
      >
        <p className="font-bold">Drop image to upload</p>
      </div>
    </Card>
  );
}
