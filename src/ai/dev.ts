import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-defect-descriptions.ts';
import '@/ai/flows/suggest-defect-categories.ts';