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
  Save,
  Share,
  Printer,
  Mail,
  Calendar,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
} from '@/components/ui/dialog';
import { Separator } from './ui/separator';
import Image from 'next/image';

const defectSchema = z.object({
  title: z.string().min(1, "Title is required."),
  description: z.string().min(1, "Description is required."),
  location: z.string().min(1, "Location is required."),
  severity: z.enum(['Low', 'Medium', 'High', 'Critical']),
  assignee: z.string().optional(),
  status: z.enum(['Open', 'In Progress', 'Closed']),
  image: z.string().optional(),
  categories: z.array(z.string()).optional(),
});

type DefectFormData = z.infer<typeof defectSchema>;

const emptyDefect: Omit<Defect, 'id' | 'createdAt' | 'createdAtDate'> = {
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
  defect?: (Defect & { createdAtDate: Date }) | null;
  onSave: (
    data: Omit<Defect, 'id' | 'createdAt' | 'createdAtDate' | 'imageHint'>
  ) => void;
  onCancel: () => void;
  isAddingNew: boolean;
  onDelete: (id: string) => void;
}

function ReportPreview({ defect }: { defect: Defect & { createdAtDate: Date } }) {
  const [reportGeneratedDate, setReportGeneratedDate] = useState('');
  const [defectReportedDate, setDefectReportedDate] = useState('');

  useEffect(() => {
    setReportGeneratedDate(format(new Date(), 'PPp'));
    if (defect?.createdAtDate) {
      setDefectReportedDate(format(defect.createdAtDate, 'PPP p'));
    }
  }, [defect]);

  const handlePrint = () => {
    const printContent = document.getElementById('report-preview-content');
    if (printContent) {
      const originalContents = document.body.innerHTML;
      document.body.innerHTML = printContent.innerHTML;
      window.print();
      document.body.innerHTML = originalContents;
      // We need to re-attach the event listeners after printing, this is a simple way to force a re-render of the page
      window.location.reload();
    }
  };

  const handleEmail = () => {
    if (!defect) return;
    const reportUrl = `${window.location.origin}/report/${defect.id}`;
    const subject = `Defect Report: ${defect.title}`;
    const body = `Please find the defect report at the following link: ${reportUrl}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
     <DialogContent className="max-w-4xl h-[90dvh] flex flex-col">
      <DialogHeader>
        <DialogTitle>Report Preview</DialogTitle>
        <DialogDescription>
          This is a preview of the report. You can print it or share it via email.
        </DialogDescription>
      </DialogHeader>
      <div id="report-preview-content" className="flex-1 overflow-y-auto p-2 border rounded-lg">
         <style>{`
          @media print {
            body, .radix-portal {
              visibility: hidden;
            }
            #report-preview-content, #report-preview-content * {
              visibility: visible;
            }
            #report-preview-content {
              position: absolute;
              left: 0;
              top: 0;
              right: 0;
              bottom: 0;
              margin: 0;
              padding: 0;
              border: none;
              box-shadow: none;
              height: auto;
            }
            .no-print { display: none !important; }
          }
      `}</style>
      <main className="mx-auto max-w-4xl rounded-lg border bg-card shadow-lg">
        <header className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0 border-b p-6">
          <div className="flex items-center gap-4">
            <FileText className="h-10 w-10 text-primary" />
            <div>
              <h1 className="font-headline text-3xl font-bold">Defect Report</h1>
              <p className="text-muted-foreground">ID: {defect.id}</p>
            </div>
          </div>
        </header>

        <div className="p-6 md:p-8">
          <Card className="border-0 shadow-none">
            <CardHeader className="px-0">
              <CardTitle className="font-headline text-2xl">
                {defect.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-0">
              <div className="mb-6">
                {defect.image && (
                <Image
                  src={defect.image}
                  alt={defect.title}
                  width={800}
                  height={600}
                  className="w-full rounded-lg object-cover"
                  data-ai-hint={defect.imageHint}
                />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 text-sm">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 flex-shrink-0 text-primary" />
                  <div>
                    <p className="font-semibold">Date Reported</p>
                    <p className="text-muted-foreground h-5">
                      {defectReportedDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 flex-shrink-0 text-primary" />
                  <div>
                    <p className="font-semibold">Location</p>
                    <p className="text-muted-foreground">{defect.location}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <User className="h-5 w-5 flex-shrink-0 text-primary" />
                  <div>
                    <p className="font-semibold">Assignee</p>
                    <p className="text-muted-foreground">
                      {defect.assignee || 'Unassigned'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FileText className="h-5 w-5 flex-shrink-0 text-primary" />
                  <div>
                    <p className="font-semibold">Status</p>
                    <Badge
                      variant={
                        defect.status === 'Closed' ? 'secondary' : 'default'
                      }
                    >
                      {defect.status}
                    </Badge>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="pt-0.5">
                    <SeverityBadge severity={defect.severity} />
                  </div>
                </div>
              </div>

              <Separator className="my-8" />

              <div>
                <h3 className="font-headline text-xl font-semibold mb-4">
                  Description
                </h3>
                <p className="text-base leading-relaxed text-foreground/80">
                  {defect.description}
                </p>
              </div>

              {defect.categories && defect.categories.length > 0 && (
                <>
                  <Separator className="my-8" />
                  <div>
                    <h3 className="font-headline text-xl font-semibold mb-4">
                      Categories
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {defect.categories.map((cat) => (
                        <Badge key={cat} variant="outline">
                          {cat}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
        <footer className="border-t p-6 text-center text-xs text-muted-foreground h-8">
          <p>
            Report generated by Defect Plus on {reportGeneratedDate}
          </p>
        </footer>
      </main>
      </div>
       <DialogFooter className="pt-4 border-t no-print">
          <DialogClose asChild>
             <Button type="button" variant="secondary">
              Close
            </Button>
          </DialogClose>
          <Button onClick={handleEmail}>
            <Mail className="mr-2 h-4 w-4" />
            Email Report
          </Button>
           <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print / Save as PDF
          </Button>
        </DialogFooter>
    </DialogContent>
  );
}

export function DefectForm({
  defect,
  onSave,
  onCancel,
  isAddingNew,
  onDelete,
}: DefectFormProps) {
  const [isSummarizing, startTransition] = useTransition();
  const [imagePreview, setImagePreview] = useState<string | null>(
    defect?.image ?? null
  );
  const [suggestedCategories, setSuggestedCategories] = useState<string[]>(
    defect?.categories ?? []
  );
  const [formattedDate, setFormattedDate] = useState('');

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

  useEffect(() => {
    const currentValues = isAddingNew || !defect ? emptyDefect : defect;
    reset(currentValues);
    setImagePreview(currentValues.image ?? null);
    setSuggestedCategories(currentValues.categories ?? []);

    if (defect && !isAddingNew) {
      const date = defect.createdAtDate;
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
        // Summarization Failed
      } else if (result.summary) {
        setValue('description', result.summary, { shouldDirty: true });
        setSuggestedCategories(result.categories || []);
        // Description Summarized!
      }
    });
  };

  const processSubmit = (data: DefectFormData) => {
    onSave({
      ...data,
      image: imagePreview || '',
      categories: suggestedCategories,
    });
    if (isAddingNew) {
      reset(data); // prevent form from being dirty after save
    }
  };

  const handleDeleteClick = () => {
    if (defect) {
      onDelete(defect.id);
    }
  };

  const formKey = defect?.id || 'new-defect';

  return (
    <form
      onSubmit={handleSubmit(processSubmit)}
      className="space-y-6"
      key={formKey}
    >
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
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                       <FileText className="mr-2 h-4 w-4" /> Export Report
                    </Button>
                  </DialogTrigger>
                  <ReportPreview defect={defect} />
                </Dialog>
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
          <Button type="submit" disabled={!isDirty || isSubmitting}>
            {isSubmitting && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {isAddingNew ? 'Create Defect' : 'Save Changes'}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
