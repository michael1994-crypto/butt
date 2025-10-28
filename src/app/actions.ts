'use server';

import { summarizeDefectDescription } from '@/ai/flows/summarize-defect-descriptions';

export async function getSummaryForDescription(description: string): Promise<{
  summary?: string;
  categories?: string[];
  error?: string;
}> {
  if (!description || description.trim().length < 10) {
    return { error: 'Please provide a more detailed description.' };
  }
  try {
    const result = await summarizeDefectDescription({ description });
    return { summary: result.summary, categories: result.categorySuggestions };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to generate summary. Please try again.' };
  }
}
