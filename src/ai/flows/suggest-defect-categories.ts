'use server';

/**
 * @fileOverview A defect category suggestion AI agent.
 *
 * - suggestDefectCategories - A function that handles the defect category suggestion process.
 * - SuggestDefectCategoriesInput - The input type for the suggestDefectCategories function.
 * - SuggestDefectCategoriesOutput - The return type for the suggestDefectCategories function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestDefectCategoriesInputSchema = z.object({
  description: z.string().describe('The description of the defect.'),
});
export type SuggestDefectCategoriesInput = z.infer<
  typeof SuggestDefectCategoriesInputSchema
>;

const SuggestDefectCategoriesOutputSchema = z.object({
  categories: z
    .array(z.string())
    .describe('Suggested categories for the defect.'),
});
export type SuggestDefectCategoriesOutput = z.infer<
  typeof SuggestDefectCategoriesOutputSchema
>;

export async function suggestDefectCategories(
  input: SuggestDefectCategoriesInput
): Promise<SuggestDefectCategoriesOutput> {
  return suggestDefectCategoriesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestDefectCategoriesPrompt',
  input: {schema: SuggestDefectCategoriesInputSchema},
  output: {schema: SuggestDefectCategoriesOutputSchema},
  prompt: `You are an expert in defect categorization.

  Based on the following defect description, suggest a few relevant categories.

  Description: {{{description}}}

  Categories:`,
});

const suggestDefectCategoriesFlow = ai.defineFlow(
  {
    name: 'suggestDefectCategoriesFlow',
    inputSchema: SuggestDefectCategoriesInputSchema,
    outputSchema: SuggestDefectCategoriesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
