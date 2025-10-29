'use client';

import { useEffect, useState, useTransition } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Loader2,
  MapPin,
  Sparkles,
  User,
  Trash2,
} from 'lucide-react';

import type { Defect, Severity } from '@/lib/types';
import { getSummaryForDescription } from '@/app/actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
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
  title: z.string().min(1, 'Title is required.'),
  description: z.string().min(1, 'Description is required.'),
  location: z.string().min(1, 'Location is required.'),
  severity: z.enum(['Low', 'Medium', 'High', 'Critical']),
  assignee: z.string().optional(),
  status: z.enum(['Open', 'In Progress', 'Closed']),
  image: z.string().optional(),
  categories: z.array(z.string()).optional(),
});

type DefectFormData = z.infer<typeof defectSchema>;

export const emptyDefect: Omit<Defect, 'id' | 'createdAt' | 'createdAtDate' | 'reportId' | 'updatedAt'> = {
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
  onSave: (
    data: Omit<Defect, 'id' | 'createdAt' | 'createdAtDate' | 'imageHint' | 'reportId' | 'updatedAt'>,
    defectId?: string
  ) => void;
  onCancel: () => void;
  onDelete: (id: string) => void;
  isSaving: boolean;
}

export function DefectForm({
  defect,
  onSave,
  onCancel,
  onDelete,
  isSaving,
}: DefectFormProps) {
  const [isSummarizing, startTransition] = useTransition();
  const [imagePreview, setImagePreview] = useState<string | null>(
    defect?.image ?? null
  );
  const [suggestedCategories, setSuggestedCategories] = useState<string[]>(
    defect?.categories ?? []
  );

  const isAddingNew = !defect;
  const formValues = isAddingNew ? emptyDefect : defect;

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

  useEffect(() => {
    const currentValues = isAddingNew ? emptyDefect : defect;
    reset(currentValues);
    setImagePreview(currentValues.image ?? null);
    setSuggestedCategories(currentValues.categories ?? []);
  }, [defect, isAddingNew, reset]);

  const handleSummarize = () => {
    const description = getValues('description');
    startTransition(async () => {
      const result = await getSummaryForDescription(description);
      if (result.error) {
        // Summarization Failed
      } else if (result.summary) {
        setValue('description', result.summary, { shouldDirty: true });
        setSuggestedCategories(result.categories || []);
        // Description Summarized!
      }
    });
  };

  const processSubmit = (data: DefectFormData) => {
    onSave(
      {
        ...data,
        image: imagePreview || '',
        categories: suggestedCategories,
      },
      defect?.id
    );
  };

  const handleDeleteClick = () => {
    if (defect) {
      onDelete(defect.id);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(processSubmit)}
      className="space-y-6"
    >
      <Card className="overflow-hidden">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="font-headline text-xl">
                {isAddingNew ? 'New Defect' : 'Edit Defect'}
              </CardTitle>
            </div>
            {!isAddingNew && defect && (
              <div className="flex items-center gap-2">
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
                      <AlertDialogAction onClick={handleDeleteClick}>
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
          {errors.image && (
              <p className="mt-1 text-sm text-destructive">
                {errors.image.message}
              </p>
            )}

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
                  <Select onValueChange={field.onChange} value={field.value}>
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
        <CardFooter className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={!isDirty || isSaving}>
            {isSaving && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {isAddingNew ? 'Add Defect' : 'Save Changes'}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
