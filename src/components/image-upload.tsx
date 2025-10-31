'use client';

import { useState, useRef, type DragEvent, useEffect } from 'react';
import Image from 'next/image';
import { FileUp, Upload, Loader2, XCircle } from 'lucide-react';
import { useStorage, useUser } from '@/firebase';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';

import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from './ui/button';

interface ImageUploadProps {
  onImageSelect: (url: string | null) => void;
  initialImage?: string | null;
}

type UploadStatus = 'idle' | 'uploading' | 'success' | 'error';

export function ImageUpload({ onImageSelect, initialImage }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(initialImage || null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [status, setStatus] = useState<UploadStatus>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const storage = useStorage();
  const { user } = useUser();

  useEffect(() => {
    if (initialImage) {
      setImagePreview(initialImage);
      setStatus('success');
    } else {
      setImagePreview(null);
      setStatus('idle');
    }
  }, [initialImage]);

  const handleFile = (file: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    if (!user || !storage) {
        console.error("User or storage not available");
        setStatus('error');
        return;
    }

    // Reset previous image if any
    if (imagePreview) {
      handleRemoveImage();
    }
    
    setStatus('uploading');
    setUploadProgress(0);

    const storageRef = ref(storage, `defect_images/${user.uid}/${Date.now()}-${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploadProgress(progress);
      },
      (error) => {
        console.error('Upload failed:', error);
        setStatus('error');
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
          setImagePreview(downloadURL);
          onImageSelect(downloadURL);
          setStatus('success');
        });
      }
    );
  };
  
  const handleRemoveImage = () => {
    if (!imagePreview || !storage) return;

    try {
        const imageRef = ref(storage, imagePreview);
        deleteObject(imageRef).catch((error) => {
          // Even if deletion fails, clear it from UI
          console.warn("Could not delete image from storage:", error);
        });
    } catch (error) {
        console.warn("Invalid image URL for deletion:", error);
    }


    setImagePreview(null);
    onImageSelect(null);
    setStatus('idle');
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };


  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (status !== 'uploading') setIsDragging(true);
  };

  const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (status === 'uploading') return;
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

  const renderContent = () => {
    switch (status) {
      case 'uploading':
        return (
           <div className="flex h-full w-full flex-col items-center justify-center text-center text-muted-foreground p-4">
              <Loader2 className="h-10 w-10 animate-spin mb-4" />
              <p className="font-semibold">Uploading...</p>
              <Progress value={uploadProgress} className="w-full max-w-xs mt-2 h-2" />
           </div>
        );
      case 'success':
         if (imagePreview) {
          return (
             <>
               <Image
                 src={imagePreview}
                 alt="Defect preview"
                 fill
                 className="object-cover"
                 data-ai-hint="defect image"
               />
               <Button variant="destructive" size="icon" className="absolute top-2 right-2 z-10 h-7 w-7" onClick={(e) => { e.stopPropagation(); handleRemoveImage(); }}>
                   <XCircle className="h-5 w-5"/>
               </Button>
            </>
          );
        }
        // Fallback to idle if success but no preview
        return renderIdle();
      case 'error':
        return (
          <div className="flex h-full w-full flex-col items-center justify-center text-center text-destructive p-4">
              <XCircle className="h-10 w-10 mb-4" />
              <p className="font-semibold">Upload Failed</p>
              <Button variant="link" size="sm" onClick={() => setStatus('idle')}>Try Again</Button>
           </div>
        );
      case 'idle':
      default:
        return renderIdle();
    }
  }

  const renderIdle = () => (
     <div className="flex h-full w-full flex-col items-center justify-center text-center text-muted-foreground">
          <Upload className="h-10 w-10" />
          <p className="mt-4 font-semibold">
            Drag & drop an image here, or click to select
          </p>
          <p className="text-sm">Max file size 5MB</p>
     </div>
  );
  
  return (
    <Card
      className={cn(
        'relative aspect-[16/9] w-full overflow-hidden border-2 border-dashed transition-all',
        isDragging ? 'border-primary bg-primary/10' : 'border-border',
        status !== 'idle' && 'border-solid',
        status !== 'uploading' && 'cursor-pointer'
      )}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={() => status !== 'uploading' && fileInputRef.current?.click()}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={onFileInputChange}
        className="hidden"
        accept="image/*"
        disabled={status === 'uploading'}
      />
      {renderContent()}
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
