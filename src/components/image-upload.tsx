'use client';

import { useState, useRef, type DragEvent, useEffect } from 'react';
import Image from 'next/image';
import { FileUp, Upload } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';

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

        const img = document.createElement('img');
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1920;
          const MAX_HEIGHT = 1080;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.8); // Compress to JPEG with 80% quality
            setImagePreview(dataUrl);
            onImageSelect(dataUrl);
          }
        };
        img.src = result;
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
          <p className="text-sm">Images will be resized and compressed</p>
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
