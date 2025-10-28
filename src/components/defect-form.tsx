'use client';

import { useEffect, useState, useTransition, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import {
  Loader2,
  MapPin,
  Sparkles,
  User,
  FileText,
  Trash2,
  ArrowLeft,
  Save,
} from 'lucide-react';
import { format } from 'date-fns';

import type { Defect, Severity } from '@/lib/types';
import { getSummaryForDescription } from '@/app/actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ImageUpload } from '@/components/image-upload';
import { Badge } from '@/components/ui/badge';
import { SeverityBadge } from './severity-badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const defectSchema = z.object({
  title: z.string(),
  description: z.string(),
  location: z.string(),
  severity: z.enum(['Low', 'Medium', 'High', 'Critical']),
  assignee: z.string().optional(),
  status: z.enum(['Open', 'In Progress', 'Closed']),
  image: z.string().optional(),
  categories: z.array(z.string()).optional(),
});

type DefectFormData = z.infer<typeof defectSchema>;

const emptyDefect: Omit<Defect, 'id' | 'createdAt'> = {
  title: '',
  description: '',
  location: '',
  severity: 'Medium',
  assignee: '',
  status: 'Open',
  image: '',
  imageHint: '',
  categories: [],
};

interface DefectFormProps {
  defect?: Defect | null;
  onSave: (data: Omit<Defect, 'id' | 'createdAt' | 'imageHint'>) => void;
  onCancel: () => void;
  isAddingNew: boolean;
  onDelete: (id: string) => void;
}

// Debounce hook
const useDebounce = (value: any, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};


export function DefectForm({
  defect,
  onSave,
  onCancel,
  isAddingNew,
  onDelete,
}: DefectFormProps) {
  const [isSummarizing, startTransition] = useTransition();
  const { toast } = useToast();
  const [imagePreview, setImagePreview] = useState<string | null>(
    defect?.image ?? null
  );
  const [suggestedCategories, setSuggestedCategories] = useState<string[]>(
    defect?.categories ?? []
  );
  const [formattedDate, setFormattedDate] = useState('');
  const [autosaveStatus, setAutosaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');


  const formValues = isAddingNew || !defect ? emptyDefect : defect;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    reset,
    watch,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<DefectFormData>({
    resolver: zodResolver(defectSchema),
    defaultValues: formValues,
  });

  const watchedFields = watch();
  const debouncedFields = useDebounce(watchedFields, 2000);

  const handleAutosave = useCallback((data: DefectFormData) => {
    if (isDirty && !isAddingNew) {
      setAutosaveStatus('saving');
      onSave({ ...data, image: imagePreview || '', categories: suggestedCategories });
      setTimeout(() => {
        setAutosaveStatus('saved');
        reset(data); // Mark form as not dirty
         setTimeout(() => {
          setAutosaveStatus('idle');
        }, 2000);
      }, 1000);
    }
  }, [isDirty, isAddingNew, onSave, imagePreview, suggestedCategories, reset]);

  useEffect(() => {
    if (isDirty && !isAddingNew) {
      handleAutosave(debouncedFields);
    }
  }, [debouncedFields, isDirty, isAddingNew, handleAutosave]);

  useEffect(() => {
    const currentValues = isAddingNew || !defect ? emptyDefect : defect;
    reset(currentValues);
    setImagePreview(currentValues.image ?? null);
    setSuggestedCategories(currentValues.categories ?? []);

    if (defect && !isAddingNew) {
      const date = defect.createdAt;
      if (date) {
        setFormattedDate(format(date, 'PP'));
      }
    } else {
      setFormattedDate('');
    }
  }, [defect, isAddingNew, reset]);


  const handleSummarize = () => {
    const description = getValues('description');
    startTransition(async () => {
      const result = await getSummaryForDescription(description);
      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Summarization Failed',
          description: result.error,
        });
      } else if (result.summary) {
        setValue('description', result.summary, { shouldDirty: true });
        setSuggestedCategories(result.categories || []);
        toast({
          title: 'Description Summarized!',
          description:
            'The defect description has been updated with an AI summary.',
        });
      }
    });
  };

  const processSubmit = (data: DefectFormData) => {
    onSave({ ...data, image: imagePreview || '', categories: suggestedCategories });
    if (!isAddingNew) {
      toast({
        title: `Defect Updated`,
        description: `Defect "${data.title}" has been saved successfully.`,
      });
    } else {
      toast({
        title: `Defect Created`,
        description: `Defect "${data.title}" has been created successfully.`,
      });
    }
    reset(data); // prevent form from being dirty after save
  };

  const handleDelete = () => {
    if (defect) {
      onDelete(defect.id);
      toast({
        title: 'Defect Deleted',
        description: `Defect "${defect.title}" has been removed.`,
      });
    }
  };

  const formKey = defect?.id || 'new-defect';

  return (
    <form onSubmit={handleSubmit(processSubmit)} className="space-y-6" key={formKey}>
       <div className="flex items-center gap-4 mb-4">
          <Button variant="outline" size="icon" onClick={onCancel}>
            <ArrowLeft />
          </Button>
          <h1 className="font-headline text-2xl font-bold">
            {isAddingNew ? 'Create New Defect' : 'Edit Defect'}
          </h1>
        </div>
      <Card className="overflow-hidden">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="font-headline text-2xl">
                {isAddingNew ? 'Defect Details' : defect?.title}
              </CardTitle>
              {!isAddingNew && defect && (
                <CardDescription className="mt-1">
                  ID: {defect.id} &middot; Reported on {formattedDate}
                </CardDescription>
              )}
            </div>
            {!isAddingNew && defect && (
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/report/${defect.id}`} target="_blank">
                    <FileText className="mr-2 h-4 w-4" /> View Report
                  </Link>
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="icon">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently
                        delete the defect "{defect.title}".
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <ImageUpload
            key={defect?.id || 'new'}
            onImageSelect={(dataUrl) => {
              setImagePreview(dataUrl);
              setValue('image', dataUrl, { shouldDirty: true });
            }}
            initialImage={imagePreview}
          />

          <div>
            <Label htmlFor="title">Title</Label>
            <Input id="title" {...register('title')} />
            {errors.title && (
              <p className="mt-1 text-sm text-destructive">
                {errors.title.message}
              </p>
            )}
          </div>

          <div className="relative">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              rows={6}
              className="pr-12"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-1 top-7 text-accent hover:text-accent"
              onClick={handleSummarize}
              disabled={isSummarizing}
              aria-label="Summarize with AI"
            >
              {isSummarizing ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Sparkles className="h-5 w-5" />
              )}
            </Button>
            {errors.description && (
              <p className="mt-1 text-sm text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          {suggestedCategories.length > 0 && (
            <div>
              <Label>Suggested Categories</Label>
              <div className="flex flex-wrap gap-2 pt-2">
                {suggestedCategories.map((cat, i) => (
                  <Badge
                    key={i}
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() => {
                      const currentCategories = getValues('categories') || [];
                      if (!currentCategories.includes(cat)) {
                        setValue('categories', [...currentCategories, cat], {
                          shouldDirty: true,
                        });
                      }
                    }}
                  >
                    {cat}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <Label htmlFor="location">Location</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="location"
                  {...register('location')}
                  className="pl-9"
                />
              </div>
              {errors.location && (
                <p className="mt-1 text-sm text-destructive">
                  {errors.location.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="assignee">Assignee (Optional)</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="assignee"
                  {...register('assignee')}
                  className="pl-9"
                />
              </div>
              {errors.assignee && (
                <p className="mt-1 text-sm text-destructive">
                  {errors.assignee.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <Label>Severity</Label>
              <Controller
                name="severity"
                control={control}
                render={({ field }) => (
                  <Select
                    onValueChange={(value) => field.onChange(value as Severity)}
                    value={field.value}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select severity" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Low">
                        <SeverityBadge severity="Low" />
                      </SelectItem>
                      <SelectItem value="Medium">
                        <SeverityBadge severity="Medium" />
                      </SelectItem>
                      <SelectItem value="High">
                        <SeverityBadge severity="High" />
                      </SelectItem>
                      <SelectItem value="Critical">
                        <SeverityBadge severity="Critical" />
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div>
              <Label>Status</Label>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Open">Open</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between items-center gap-2">
          <div className="text-sm text-muted-foreground">
            {!isAddingNew && (
              <>
                {autosaveStatus === 'saving' && (
                   <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving...</span>
                  </div>
                )}
                {autosaveStatus === 'saved' && (
                  <div className="flex items-center gap-2">
                    <Save className="h-4 w-4" />
                    <span>Saved</span>
                  </div>
                )}
              </>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={!isDirty || isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isAddingNew ? 'Create Defect' : 'Save Changes'}
            </Button>
          </div>
        </CardFooter>
      </Card>
    </form>
  );
}
