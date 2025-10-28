'use server';

/**
 * @fileOverview A defect description summarization AI agent.
 *
 * - summarizeDefectDescription - A function that handles the defect description summarization process.
 * - SummarizeDefectDescriptionInput - The input type for the summarizeDefectDescription function.
 * - SummarizeDefectDescriptionOutput - The return type for the summarizeDefectDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeDefectDescriptionInputSchema = z.object({
  description: z
    .string()
    .describe('The detailed description of the defect to be summarized.'),
});
export type SummarizeDefectDescriptionInput = z.infer<
  typeof SummarizeDefectDescriptionInputSchema
>;

const SummarizeDefectDescriptionOutputSchema = z.object({
  summary: z
    .string()
    .describe('A concise summary of the defect description.'),
  categorySuggestions: z
    .array(z.string())
    .describe('Suggested categories for the defect.'),
});
export type SummarizeDefectDescriptionOutput = z.infer<
  typeof SummarizeDefectDescriptionOutputSchema
>;

export async function summarizeDefectDescription(
  input: SummarizeDefectDescriptionInput
): Promise<SummarizeDefectDescriptionOutput> {
  return summarizeDefectDescriptionFlow(input);
}

const summarizeDefectDescriptionPrompt = ai.definePrompt({
  name: 'summarizeDefectDescriptionPrompt',
  input: {schema: SummarizeDefectDescriptionInputSchema},
  output: {schema: SummarizeDefectDescriptionOutputSchema},
  prompt: `You are an expert at summarizing defect descriptions and suggesting categories.

  Summarize the following defect description in a concise manner and suggest relevant categories.

  Defect Description: {{{description}}}
  \n
  Summary:
  \n
  Category Suggestions:`, // Removed example output to let the LLM generate more freely
});

const summarizeDefectDescriptionFlow = ai.defineFlow(
  {
    name: 'summarizeDefectDescriptionFlow',
    inputSchema: SummarizeDefectDescriptionInputSchema,
    outputSchema: SummarizeDefectDescriptionOutputSchema,
  },
  async input => {
    const {output} = await summarizeDefectDescriptionPrompt(input);
    return output!;
  }
);
