
type ProjectFile = {
  path: string;
  content: string;
};

export const allFiles: ProjectFile[] = [
  {
    path: '.env',
    content: ``,
  },
  {
    path: 'README.md',
    content: `# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.
`,
  },
  {
    path: 'apphosting.yaml',
    content: `# Settings to manage and configure a Firebase App Hosting backend.
# https://firebase.google.com/docs/app-hosting/configure

runConfig:
  # Increase this value if you'd like to automatically spin up
  # more instances in response to increased traffic.
  maxInstances: 1
`,
  },
  {
    path: 'components.json',
    content: `{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.ts",
    "css": "src/app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}`,
  },
  {
    path: 'docs/backend.json',
    content: `{
  "entities": {
    "DefectReport": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "title": "DefectReport",
      "type": "object",
      "description": "Represents a defect report, including details and associated images.",
      "properties": {
        "id": {
          "type": "string",
          "description": "Unique identifier for the DefectReport entity."
        },
        "description": {
          "type": "string",
          "description": "Detailed description of the defect."
        },
        "location": {
          "type": "string",
          "description": "Location of the defect within the asset or area."
        },
        "severity": {
          "type": "string",
          "description": "Severity level of the defect (e.g., Low, Medium, High)."
        },
        "assigneeId": {
          "type": "string",
          "description": "Reference to User assigned to resolve the defect. (Relationship: User 1:N DefectReport)"
        },
        "imageId": {
          "type": "string",
          "description": "Reference to the Image entity associated with the defect. (Relationship: Image 1:1 DefectReport)"
        },
        "reportDate": {
          "type": "string",
          "description": "Date the report was generated.",
          "format": "date-time"
        },
        "status": {
          "type": "string",
          "description": "The status of the defect report (e.g., Open, In Progress, Resolved)."
        }
      },
      "required": [
        "id",
        "description",
        "location",
        "severity",
        "assigneeId",
        "imageId",
        "reportDate",
        "status"
      ]
    },
    "User": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "title": "User",
      "type": "object",
      "description": "Represents a user of the application.",
      "properties": {
        "id": {
          "type": "string",
          "description": "Unique identifier for the User entity."
        },
        "email": {
          "type": "string",
          "description": "Email address of the user.",
          "format": "email"
        },
        "name": {
          "type": "string",
          "description": "Full name of the user."
        },
        "role": {
          "type": "string",
          "description": "Role of the user within the application (e.g., Inspector, Manager)."
        }
      },
      "required": [
        "id",
        "email",
        "name",
        "role"
      ]
    },
    "Image": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "title": "Image",
      "type": "object",
      "description": "Represents an image uploaded for a defect report, stored in cloud storage.",
      "properties": {
        "id": {
          "type": "string",
          "description": "Unique identifier for the Image entity."
        },
        "storageUrl": {
          "type": "string",
          "description": "URL of the image stored in cloud storage."
        },
        "uploadDate": {
          "type": "string",
          "description": "Date and time when the image was uploaded.",
          "format": "date-time"
        },
        "fileSize": {
          "type": "number",
          "description": "Size of the image file in bytes."
        },
        "mimeType": {
          "type": "string",
          "description": "MIME type of the image (e.g., image/jpeg, image/png)."
        }
      },
      "required": [
        "id",
        "storageUrl",
        "uploadDate",
        "fileSize",
        "mimeType"
      ]
    },
    "Payment": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "title": "Payment",
      "type": "object",
      "description": "Represents a payment made via Stripe.",
      "properties": {
        "id": {
          "type": "string",
          "description": "Unique identifier for the Payment entity."
        },
        "userId": {
          "type": "string",
          "description": "Reference to the User who made the payment. (Relationship: User 1:N Payment)"
        },
        "stripeChargeId": {
          "type": "string",
          "description": "Stripe Charge ID associated with the payment."
        },
        "amount": {
          "type": "number",
          "description": "Amount of the payment."
        },
        "currency": {
          "type": "string",
          "description": "Currency of the payment (e.g., USD, EUR)."
        },
        "paymentDate": {
          "type": "string",
          "description": "Date and time the payment was made.",
          "format": "date-time"
        },
        "paymentMethod": {
          "type": "string",
          "description": "Payment method used (e.g., Credit Card, Debit Card)."
        },
        "status": {
          "type": "string",
          "description": "Status of the payment (e.g., Success, Failed, Pending)."
        }
      },
      "required": [
        "id",
        "userId",
        "stripeChargeId",
        "amount",
        "currency",
        "paymentDate",
        "paymentMethod",
        "status"
      ]
    }
  },
  "auth": {
    "providers": [
      "password",
      "google.com"
    ]
  },
  "firestore": {
    "structure": [
      {
        "path": "/users/{userId}",
        "definition": {
          "entityName": "User",
          "schema": {
            "$ref": "#/backend/entities/User"
          },
          "description": "Stores user profiles.  The 'userId' parameter is the Firebase Auth UID.",
          "params": [
            {
              "name": "userId",
              "description": "The Firebase Auth UID of the user."
            }
          ]
        }
      },
      {
        "path": "/users/{userId}/defectReports/{defectReportId}",
        "definition": {
          "entityName": "DefectReport",
          "schema": {
            "$ref": "#/backend/entities/DefectReport"
          },
          "description": "Stores defect reports created by users. Each defect report is associated with a user via the 'userId' path parameter.",
          "params": [
            {
              "name": "userId",
              "description": "The Firebase Auth UID of the user who created the defect report."
            },
            {
              "name": "defectReportId",
              "description": "The unique ID of the defect report."
            }
          ]
        }
      },
      {
        "path": "/images/{imageId}",
        "definition": {
          "entityName": "Image",
          "schema": {
            "$ref": "#/backend/entities/Image"
          },
          "description": "Stores image metadata.  Images are globally accessible for reading (storage URLs), but only authorized users (e.g., those associated with a defect report) can create/update/delete.  Consider linking Image to DefectReport with a denormalized \`defectReportId\` field on the image if granular access control is needed based on the DefectReport.",
          "params": [
            {
              "name": "imageId",
              "description": "The unique ID of the image."
            }
          ]
        }
      },
      {
        "path": "/payments/{paymentId}",
        "definition": {
          "entityName": "Payment",
          "schema": {
            "$ref": "#/backend/entities/Payment"
          },
          "description": "Stores payment information. Payments are globally accessible for reading, but can only be created or updated by authenticated users. Considers adding denormalized \`userId\` field for authorization",
          "params": [
            {
              "name": "paymentId",
              "description": "The unique ID of the payment."
            }
          ]
        }
      }
    ],
    "reasoning": "The Firestore data structure is designed to ensure security, scalability, and ease of debugging, adhering to the core design principles of Authorization Independence, Clarity of Intent, DBAC (Database-Based Access Control), and QAPs (Rules are not Filters). It also adheres to the principle that all documents in a single collection must share a homogeneous security posture. \\n\\n1.  **Authorization Independence:** Achieved primarily through denormalization. The structure avoids \`get()\` calls in security rules by including necessary authorization data directly within documents, especially for collaborative data.\\n\\n2.  **Clarity of Intent:** The structure clearly defines the purpose of each collection and document, making it easier to understand and debug security rules.\\n\\n3.  **DBAC (No Custom Claims):** User roles will be stored directly in the \`/users/{userId}\` document. Security rules will rely solely on \`request.auth.uid\` and the data within the user document, avoiding complex custom claims.\\n\\n4.  **QAPs (Rules are not Filters):**  The data structure allows for secure \`list\` operations.  Path-based ownership and membership maps, combined with clear segregation of data, ensure that rules can efficiently filter data without exposing unauthorized information.\\n\\nThe structure includes collections for \`users\`, \`images\`, \`payments\`, and \`defectReports\`. Defect reports are created under the users collection which supports the principle of path based ownership and helps simplify security rules."
  }
}`,
  },
  {
    path: 'firestore.indexes.json',
    content: `{
  "indexes": [
    {
      "collectionGroup": "reports",
      "queryScope": "COLLECTION_GROUP",
      "fields": [
        {
          "fieldPath": "ownerId",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "generationDate",
          "order": "DESCENDING"
        }
      ]
    }
  ]
}

    `,
  },
  {
    path: 'firestore.rules',
    content: `/**
 * @fileoverview Firestore Security Rules for the application.
 *
 * Core Philosophy:
 * This ruleset enforces a user-ownership model for user profiles and defect reports,
 * and a public-read, owner-write model for images and payments.
 *
 * Data Structure:
 * - /users/{userId}: Stores user profiles, accessible only to the user themselves.
 * - /users/{userId}/defectReports/{defectReportId}: Stores defect reports, accessible only to the owning user.
 * - /images/{imageId}: Stores image metadata, publicly readable but writable only by authenticated users.
 * - /payments/{paymentId}: Stores payment information, publicly readable but writable only by authenticated users.
 *
 * Key Security Decisions:
 * - User listing is disallowed to protect privacy.
 * - Images and Payments are readable by anyone, reflecting their intended public nature.
 * - Default security posture for ambiguous relationships is strict owner-only access.
 *
 * Denormalization for Authorization:
 * - Defect reports are nested under \`/users/{userId}\` to simplify ownership checks.
 */
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    /**
     * @description Manages user profiles. Only the authenticated user can read or write their own profile.
     * @path /users/{userId}
     * @allow (create) User with UID 'user_abc' creates their profile: request.auth.uid == 'user_abc'
     * @deny (create) User with UID 'user_abc' tries to create a profile for 'user_xyz': request.auth.uid != 'user_xyz'
     * @allow (get) User with UID 'user_abc' reads their profile.
     * @deny (get) User with UID 'user_abc' tries to read the profile of 'user_xyz'.
     * @allow (update) User with UID 'user_abc' updates their profile.
     * @deny (update) User with UID 'user_abc' tries to update the profile of 'user_xyz'.
     * @allow (delete) User with UID 'user_abc' deletes their profile.
     * @deny (delete) User with UID 'user_abc' tries to delete the profile of 'user_xyz'.
     * @principle Enforces document ownership for all operations.
     */
    match /users/{userId} {
      allow create: if isSignedIn() && isOwner(userId) && request.resource.data.id == userId;
      allow get: if isSignedIn() && isOwner(userId);
      allow list: if false; // Disallow user listing for privacy.
      allow update: if isSignedIn() && isExistingOwner(userId) && request.resource.data.id == resource.data.id;
      allow delete: if isSignedIn() && isExistingOwner(userId);
    }

    /**
     * @description Manages defect reports for a specific user. Only the owning user can create, read, update, or delete defect reports under their user ID.
     * @path /users/{userId}/defectReports/{defectReportId}
     * @allow (create) User with UID 'user_abc' creates a defect report under their ID.
     * @deny (create) User with UID 'user_abc' tries to create a defect report under 'user_xyz' ID.
     * @allow (get) User with UID 'user_abc' reads a defect report under their ID.
     * @deny (get) User with UID 'user_abc' tries to read a defect report under 'user_xyz' ID.
     * @allow (update) User with UID 'user_abc' updates a defect report under their ID.
     * @deny (update) User with UID 'user_abc' tries to update a defect report under 'user_xyz' ID.
     * @allow (delete) User with UID 'user_abc' deletes a defect report under their ID.
     * @deny (delete) User with UID 'user_abc' tries to delete a defect report under 'user_xyz' ID.
     * @principle Enforces strict user-ownership for defect reports.
     */
    match /users/{userId}/defectReports/{defectReportId} {
      allow create: if isSignedIn() && isOwner(userId);
      allow get: if isSignedIn() && isOwner(userId);
      allow list: if isSignedIn() && isOwner(userId);
      allow update: if isSignedIn() && isExistingOwner(userId);
      allow delete: if isSignedIn() && isExistingOwner(userId);
    }

    /**
     * @description Manages images. Images are publicly readable, but only authenticated users can create, update, or delete them. Consider linking Image to DefectReport with a denormalized \`defectReportId\` field on the image if granular access control is needed based on the DefectReport.
     * @path /images/{imageId}
     * @allow (get) Any user (or no user) can read image metadata.
     * @allow (list) Any user (or no user) can list images.
     * @allow (create) Authenticated user creates a new image.
     * @deny (create) Unauthenticated user tries to create a new image.
     * @allow (update) Authenticated user updates an existing image.
     * @deny (update) Unauthenticated user tries to update an existing image.
     * @allow (delete) Authenticated user deletes an existing image.
     * @deny (delete) Unauthenticated user tries to delete an existing image.
     * @principle Public read access, authenticated write access.
     */
    match /images/{imageId} {
      allow get: if true;
      allow list: if true;
      allow create: if isSignedIn();
      allow update: if isSignedIn() && resource != null;
      allow delete: if isSignedIn() && resource != null;
    }

    /**
     * @description Manages payments. Payments are publicly readable, but only authenticated users can create, update, or delete them. Considers adding denormalized \`userId\` field for authorization
     * @path /payments/{paymentId}
     * @allow (get) Any user (or no user) can read payment information.
     * @allow (list) Any user (or no user) can list payments.
     * @allow (create) Authenticated user creates a new payment.
     * @deny (create) Unauthenticated user tries to create a new payment.
     * @allow (update) Authenticated user updates an existing payment.
     * @deny (update) Unauthenticated user tries to update an existing payment.
     * @allow (delete) Authenticated user deletes an existing payment.
     * @deny (delete) Unauthenticated user tries to delete an existing payment.
     * @principle Public read access, authenticated write access.
     */
    match /payments/{paymentId} {
      allow get: if true;
      allow list: if true;
      allow create: if isSignedIn();
      allow update: if isSignedIn() && resource != null;
      allow delete: if isSignedIn() && resource != null;
    }
  }

  // Helper functions
  function isSignedIn() {
    return request.auth != null;
  }

  function isOwner(userId) {
    return request.auth.uid == userId;
  }

  function isExistingOwner(userId) {
    return isOwner(userId) && resource != null;
  }
}
`,
  },
  {
    path: 'next.config.ts',
    content: `import type {NextConfig} from 'next';
import withPWAInit from '@ducanh2912/next-pwa';

const pwa = withPWAInit({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
});

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default pwa(nextConfig);
`,
  },
  {
    path: 'package.json',
    content: `{
  "name": "nextn",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev --turbopack -p 9002",
    "genkit:dev": "genkit start -- tsx src/ai/dev.ts",
    "genkit:watch": "genkit start -- tsx --watch src/ai/dev.ts",
    "build": "NODE_ENV=production next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@ducanh2912/next-pwa": "^10.2.7",
    "@genkit-ai/google-genai": "^1.20.0",
    "@genkit-ai/next": "^1.20.0",
    "@hookform/resolvers": "^4.1.3",
    "@radix-ui/react-accordion": "^1.2.3",
    "@radix-ui/react-alert-dialog": "^1.1.6",
    "@radix-ui/react-avatar": "^1.1.3",
    "@radix-ui/react-checkbox": "^1.1.4",
    "@radix-ui/react-collapsible": "^1.1.11",
    "@radix-ui/react-dialog": "^1.1.6",
    "@radix-ui/react-dropdown-menu": "^2.1.6",
    "@radix-ui/react-label": "^2.1.2",
    "@radix-ui/react-menubar": "^1.1.6",
    "@radix-ui/react-popover": "^1.1.6",
    "@radix-ui/react-progress": "^1.1.2",
    "@radix-ui/react-radio-group": "^1.2.3",
    "@radix-ui/react-scroll-area": "^1.2.3",
    "@radix-ui/react-select": "^2.1.6",
    "@radix-ui/react-separator": "^1.1.2",
    "@radix-ui/react-slider": "^1.2.3",
    "@radix-ui/react-slot": "^1.2.3",
    "@radix-ui/react-switch": "^1.1.3",
    "@radix-ui/react-tabs": "^1.1.3",
    "@radix-ui/react-toast": "^1.2.6",
    "@radix-ui/react-tooltip": "^1.1.8",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "date-fns": "^3.6.0",
    "dotenv": "^16.5.0",
    "embla-carousel-react": "^8.6.0",
    "firebase": "^11.9.1",
    "genkit": "^1.20.0",
    "html2pdf.js": "^0.10.1",
    "lucide-react": "^0.475.0",
    "next": "15.3.3",
    "patch-package": "^8.0.0",
    "react": "^18.3.1",
    "react-day-picker": "^8.10.1",
    "react-dom": "^18.3.1",
    "react-hook-form": "^7.54.2",
    "recharts": "^2.15.1",
    "tailwind-merge": "^3.0.1",
    "tailwindcss-animate": "^1.0.7",
    "zod": "^3.24.2"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "genkit-cli": "^1.20.0",
    "postcss": "^8",
    "tailwindcss": "^3.4.1",
    "typescript": "^5"
  }
}
`,
  },
  {
    path: 'src/ai/dev.ts',
    content: `import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-defect-descriptions.ts';
import '@/ai/flows/suggest-defect-categories.ts';
`,
  },
  {
    path: 'src/ai/flows/suggest-defect-categories.ts',
    content: `'use server';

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
  prompt: \`You are an expert in defect categorization.

  Based on the following defect description, suggest a few relevant categories.

  Description: {{{description}}}

  Categories:\`,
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
`,
  },
  {
    path: 'src/ai/flows/summarize-defect-descriptions.ts',
    content: `'use server';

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
  prompt: \`You are an expert at summarizing defect descriptions and suggesting categories.

  Summarize the following defect description in a concise manner and suggest relevant categories.

  Defect Description: {{{description}}}
  \\n
  Summary:
  \\n
  Category Suggestions:\`, // Removed example output to let the LLM generate more freely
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
`,
  },
  {
    path: 'src/ai/genkit.ts',
    content: `import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-2.5-flash',
});
`,
  },
  {
    path: 'src/app/actions.ts',
    content: `'use server';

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
`,
  },
  {
    path: 'src/app/globals.css',
    content: `@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 200 17% 96%;
    --foreground: 240 10% 3.9%;
    --card: 0 0% 100%;
    --card-foreground: 240 10% 3.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 240 10% 3.9%;
    --primary: 231 48% 48%;
    --primary-foreground: 0 0% 98%;
    --secondary: 240 4.8% 95.9%;
    --secondary-foreground: 240 5.9% 10%;
    --muted: 240 4.8% 95.9%;
    --muted-foreground: 240 3.8% 46.1%;
    --accent: 36 100% 50%;
    --accent-foreground: 240 5.9% 10%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 0 0% 98%;
    --border: 240 5.9% 90%;
    --input: 240 5.9% 90%;
    --ring: 231 48% 48%;
    --radius: 0.5rem;
    --chart-1: 12 76% 61%;
    --chart-2: 173 58% 39%;
    --chart-3: 197 37% 24%;
    --chart-4: 43 74% 66%;
    --chart-5: 27 87% 67%;
    --sidebar-background: 240 5.9% 10%;
    --sidebar-foreground: 240 4.8% 95.9%;
    --sidebar-primary: 224.3 76.3% 48%;
    --sidebar-primary-foreground: 0 0% 100%;
    --sidebar-accent: 240 3.7% 15.9%;
    --sidebar-accent-foreground: 240 4.8% 95.9%;
    --sidebar-border: 240 3.7% 15.9%;
    --sidebar-ring: 217.2 91.2% 59.8%;
  }

  .dark {
    --background: 240 10% 3.9%;
    --foreground: 0 0% 98%;
    --card: 240 10% 3.9%;
    --card-foreground: 0 0% 98%;
    --popover: 240 10% 3.9%;
    --popover-foreground: 0 0% 98%;
    --primary: 231 48% 48%;
    --primary-foreground: 0 0% 98%;
    --secondary: 240 3.7% 15.9%;
    --secondary-foreground: 0 0% 98%;
    --muted: 240 3.7% 15.9%;
    --muted-foreground: 0 0% 63.9%;
    --accent: 36 100% 50%;
    --accent-foreground: 240 5.9% 10%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 0 0% 98%;
    --border: 240 3.7% 15.9%;
    --input: 240 3.7% 15.9%;
    --ring: 231 48% 48%;
    --chart-1: 220 70% 50%;
    --chart-2: 160 60% 45%;
    --chart-3: 30 80% 55%;
    --chart-4: 280 65% 60%;
    --chart-5: 340 75% 55%;
    --sidebar-background: 240 5.9% 10%;
    --sidebar-foreground: 240 4.8% 95.9%;
    --sidebar-primary: 224.3 76.3% 48%;
    --sidebar-primary-foreground: 0 0% 100%;
    --sidebar-accent: 240 3.7% 15.9%;
    --sidebar-accent-foreground: 240 4.8% 95.9%;
    --sidebar-border: 240 3.7% 15.9%;
    --sidebar-ring: 217.2 91.2% 59.8%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
`,
  },
  {
    path: 'src/app/layout.tsx',
    content: `import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';

export const metadata: Metadata = {
  title: 'Defect Plus',
  description:
    'Quickly upload images, document defects, and generate professional PDF reports.',
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&family=Space+Grotesk:wght@300..700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <FirebaseClientProvider>{children}</FirebaseClientProvider>
        <Toaster />
      </body>
    </html>
  );
}
`,
  },
  {
    path: 'src/app/login/page.tsx',
    content: `'use client';

import { useState, useEffect } from 'react';
import { useAuth, useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPopup,
  GoogleAuthProvider,
  User,
} from 'firebase/auth';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Separator } from '@/components/ui/separator';

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 48 48"
    width="24px"
    height="24px"
    {...props}
  >
    <path
      fill="#FFC107"
      d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
    />
    <path
      fill="#FF3D00"
      d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
    />
    <path
      fill="#4CAF50"
      d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.657-3.356-11.303-8h-8.047v-0.009C8.305,35.036,15.425,44,24,44z"
    />
    <path
      fill="#1976D2"
      d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C42.022,35.242,44,30.038,44,24C44,22.659,43.862,21.35,43.611,20.083z"
    />
  </svg>
);

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [googleIsLoading, setGoogleIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [resetEmail, setResetEmail] = useState('');
  const [isResetting, setIsResetting] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || user) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    signInWithEmailAndPassword(auth, email, password)
      .then(userCredential => {
        // Let the useEffect handle the redirect
      })
      .catch((err: any) => {
        if (err.code && err.code.startsWith('auth/')) {
          setError(err.message);
        } else {
          const permissionError = new FirestorePermissionError({
            path: \`user authentication for \${email}\`,
            operation: 'get',
            requestResourceData: { email },
          });
          errorEmitter.emit('permission-error', permissionError);
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleGoogleSignIn = async () => {
    setGoogleIsLoading(true);
    setError(null);
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider)
      .then(result => {
        // User is signed in, useEffect will handle redirect.
        // The user profile creation logic should be in the AuthGuard or a centralized place
        // to handle both email and Google sign-up.
      })
      .catch((err: any) => {
        setError(err.message);
      })
      .finally(() => {
        setGoogleIsLoading(false);
      });
  };

  const handlePasswordReset = async () => {
    if (!resetEmail) {
      setResetError('Please enter your email address.');
      return;
    }
    setIsResetting(true);
    setResetError(null);
    setResetSent(false);
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      setResetSent(true);
      toast({
        title: 'Password Reset Email Sent',
        description: 'Check your inbox for a link to reset your password.',
      });
    } catch (err: any) {
      if (err.code === 'auth/user-not-found') {
        setResetError('No user found with this email address.');
      } else {
        setResetError(err.message);
      }
    } finally {
      setIsResetting(false);
    }
  };

  const onDialogOpenChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setResetEmail('');
      setResetError(null);
      setResetSent(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Login</CardTitle>
          <CardDescription>
            Enter your email below to login to your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Button
            variant="outline"
            onClick={handleGoogleSignIn}
            disabled={googleIsLoading || isLoading}
          >
            {googleIsLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <GoogleIcon className="mr-2 h-4 w-4" />
            )}
            Sign in with Google
          </Button>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>
          <form onSubmit={handleLogin} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Dialog open={isDialogOpen} onOpenChange={onDialogOpenChange}>
                  <DialogTrigger asChild>
                    <Button
                      type="button"
                      variant="link"
                      className="p-0 h-auto text-xs"
                    >
                      Forgot password?
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Reset Password</DialogTitle>
                      <DialogDescription>
                        Enter your email address and we'll send you a link
                        to reset your password.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="reset-email" className="sr-only">
                          Email
                        </Label>
                        <Input
                          id="reset-email"
                          type="email"
                          placeholder="m@example.com"
                          required
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          disabled={isResetting || resetSent}
                        />
                      </div>
                      {resetSent && (
                        <p className="text-sm text-green-600">
                          If an account exists for {resetEmail}, you will
                          receive an email with reset instructions.
                        </p>
                      )}
                      {resetError && (
                        <p className="text-sm text-destructive">
                          {resetError}
                        </p>
                      )}
                    </div>
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button type="button" variant="secondary">
                          Cancel
                        </Button>
                      </DialogClose>
                      <Button
                        type="button"
                        onClick={handlePasswordReset}
                        disabled={isResetting || resetSent}
                      >
                        {isResetting && (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        {resetSent ? 'Email Sent' : 'Send Reset Link'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button
              className="w-full"
              type="submit"
              disabled={isLoading || googleIsLoading}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign In with Email
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col items-center">
          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{' '}
            <Link
              href="/signup"
              className="underline underline-offset-4 hover:text-primary"
            >
              Sign up
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
`,
  },
  {
    path: 'src/app/page.tsx',
    content: `import { AuthGuard } from '@/components/auth-guard';
import { Dashboard } from '@/components/dashboard';

export default function HomePage() {
  return (
    <AuthGuard>
      <Dashboard />
    </AuthGuard>
  );
}
`,
  },
  {
    path: 'src/app/report/[id]/edit/page.tsx',
    content: `'use client';

import { useMemo, useState, useEffect } from 'react';
import { useParams, notFound, useRouter } from 'next/navigation';
import { useFirestore, useUser, useMemoFirebase, useDoc, useCollection } from '@/firebase';
import {
  doc,
  setDoc,
  collection,
  Timestamp,
  writeBatch,
  query,
  where,
} from 'firebase/firestore';
import { Loader2, Plus, ArrowLeft, File, Home, Pencil, Save, X } from 'lucide-react';
import { DefectForm } from '@/components/defect-form';
import type { Defect, Report } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Button, buttonVariants } from '@/components/ui/button';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { SeverityBadge } from '@/components/severity-badge';
import { Input } from '@/components/ui/input';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { cn } from '@/lib/utils';

function ReportEditor() {
  const { id: reportId } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const [selectedDefectId, setSelectedDefectId] = useState<string | 'new' | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isReportNameEditing, setIsReportNameEditing] = useState(false);
  const [reportName, setReportName] = useState('');
  
  const reportDocRef = useMemoFirebase(
    () => (firestore && reportId ? doc(firestore, 'reports', reportId) : null),
    [firestore, reportId]
  );

  const {
    data: reportData,
    isLoading: isReportLoading,
    error: reportError,
  } = useDoc<Report>(reportDocRef);
  
  useEffect(() => {
    if (reportData) {
      setReportName(reportData.reportName);
    }
  }, [reportData]);
  
  const defectsCollectionRef = useMemoFirebase(
    () => (firestore && user ? collection(firestore, 'users', user.uid, 'defects') : null),
    [firestore, user]
  );

  const defectsQuery = useMemoFirebase(
    () => (defectsCollectionRef ? query(defectsCollectionRef, where('reportId', '==', reportId)) : null),
    [defectsCollectionRef, reportId]
  );
  
  const { data: defectsData, isLoading: areDefectsLoading } = useCollection<Defect>(defectsQuery);

  const defects = useMemo(() => {
    if (!defectsData) return [];
    return defectsData.map(d => ({
      ...d,
      createdAtDate: d.createdAt ? d.createdAt.toDate() : new Date(),
    }));
  }, [defectsData]);
  
  const selectedDefect = useMemo(() => {
    if (selectedDefectId === 'new' || !selectedDefectId) return null;
    return defects.find(d => d.id === selectedDefectId) || null;
  }, [selectedDefectId, defects]);

  const handleSaveDefect = (
    data: Omit<Defect, 'id' | 'createdAt' | 'createdAtDate' | 'imageHint' | 'reportId' | 'updatedAt'>
  ) => {
    if (!user || !firestore || !reportId || !reportDocRef) return;

    setIsSaving(true);
    
    const batch = writeBatch(firestore);
    const defectId = selectedDefect?.id;
    let newDefectId = defectId;
    let operationType: 'create' | 'update' = 'update';
    
    const defectData: Omit<Defect, 'id' | 'createdAtDate'> = {
        ...data,
        reportId: reportId,
        updatedAt: Timestamp.now(),
        createdAt: selectedDefect?.createdAt || Timestamp.now(),
    };

    let defectDocRef;
    if (defectId) {
        // Update existing defect
        defectDocRef = doc(firestore, 'users', user.uid, 'defects', defectId);
        batch.set(defectDocRef, defectData, { merge: true });
    } else {
        // Create new defect
        operationType = 'create';
        const newRef = doc(collection(firestore, 'users', user.uid, 'defects'));
        newDefectId = newRef.id;
        defectDocRef = newRef;
        batch.set(defectDocRef, { ...defectData, createdAt: Timestamp.now() });
    }
    
    // Update report's defectIds array
    if (newDefectId && !reportData?.defectIds.includes(newDefectId)) {
        const updatedDefectIds = [...(reportData?.defectIds || []), newDefectId];
        batch.update(reportDocRef, { defectIds: updatedDefectIds });
    }

    batch.commit().then(() => {
        toast({
            title: \`Defect \${defectId ? 'updated' : 'added'}!\`,
        });
        setSelectedDefectId(null);
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: \`reports/\${reportId} and associated defect\`,
            operation: operationType,
            requestResourceData: defectData
        });
        errorEmitter.emit('permission-error', permissionError);
    }).finally(() => {
        setIsSaving(false);
    });
  };

  const handleDeleteDefect = (defectId: string) => {
    if (!user || !firestore || !reportDocRef) return;
    const batch = writeBatch(firestore);
    const defectRefToDelete = doc(firestore, 'users', user.uid, 'defects', defectId);
    batch.delete(defectRefToDelete);

    // Remove from report's defectIds array
    const updatedDefectIds = reportData?.defectIds.filter(id => id !== defectId);
    batch.update(reportDocRef, { defectIds: updatedDefectIds });
    
    batch.commit().then(() => {
        toast({
            title: 'Defect Deleted',
        });
        setSelectedDefectId(null);
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: defectRefToDelete.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
    });
  };
  
  const handleSaveReportName = () => {
    if (!reportDocRef || !reportName.trim()) {
        toast({ variant: 'destructive', title: 'Report name cannot be empty' });
        return;
    }
    setDoc(reportDocRef, { reportName }, { merge: true }).then(() => {
        toast({ title: 'Report name updated!' });
        setIsReportNameEditing(false);
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: reportDocRef.path,
            operation: 'update',
            requestResourceData: { reportName }
        });
        errorEmitter.emit('permission-error', permissionError);
    });
  };

  if (isReportLoading || areDefectsLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!reportData) {
    notFound();
  }

  if (selectedDefectId) {
    return (
      <div className="p-4 sm:p-8">
        <Button variant="ghost" onClick={() => setSelectedDefectId(null)} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Report
        </Button>
        <DefectForm 
          defect={selectedDefect}
          onSave={handleSaveDefect}
          onCancel={() => setSelectedDefectId(null)}
          onDelete={handleDeleteDefect}
          isSaving={isSaving}
        />
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-8">
      <div className="flex justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex-grow">
          {isReportNameEditing ? (
             <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center w-full max-w-lg">
                <Input 
                    value={reportName} 
                    onChange={e => setReportName(e.target.value)} 
                    className="font-headline text-3xl font-bold h-14 flex-grow" 
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveReportName()}
                    autoFocus
                />
                <div className="flex gap-2">
                    <button onClick={handleSaveReportName} className={cn(buttonVariants({ size: 'icon' }))} aria-label="Save report name"><Save className="h-5 w-5" /></button>
                    <button className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }))} aria-label="Cancel editing report name" onClick={() => { setIsReportNameEditing(false); setReportName(reportData.reportName); }}>
                        <X className="h-5 w-5" />
                    </button>
                </div>
             </div>
          ) : (
            <div className="flex items-center gap-2 group">
                <h1 className="font-headline text-3xl font-bold break-words min-w-0">
                    {reportData.reportName}
                </h1>
                <Button variant="ghost" size="icon" onClick={() => setIsReportNameEditing(true)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Pencil className="h-5 w-5" />
                </Button>
            </div>
          )}
          <p className="text-muted-foreground mt-1">Editing Report</p>
        </div>
      </div>
      
      <div className="mb-6 flex flex-wrap items-center gap-2">
         <Button onClick={() => setSelectedDefectId('new')}>
            <Plus className="mr-2 h-4 w-4" /> Add Defect
        </Button>
        <Button asChild variant="outline">
          <Link href={\`/report/\${reportId}\`}>
            <File className="mr-2 h-4 w-4" /> Preview
          </Link>
        </Button>
         <Button asChild variant="outline">
            <Link href="/">
                <Home className="mr-2 h-4 w-4" /> Dashboard
            </Link>
         </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {defects.map(defect => (
          <Card key={defect.id} className="cursor-pointer hover:border-primary" onClick={() => setSelectedDefectId(defect.id)}>
            <CardHeader>
              {defect.image && <Image src={defect.image} alt={defect.title} width={400} height={300} className="rounded-t-lg object-cover aspect-[4/3]" />}
              <CardTitle>{defect.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <SeverityBadge severity={defect.severity} />
              <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{defect.description}</p>
            </CardContent>
          </Card>
        ))}
         {defects.length === 0 && (
            <div className="col-span-full text-center py-16 text-muted-foreground">
                <p>No defects yet.</p>
                <Button variant="link" onClick={() => setSelectedDefectId('new')}>Add the first defect to this report.</Button>
            </div>
         )}
      </div>

    </div>
  );
}


export default function EditReportPage() {
  const { user, isUserLoading } = useUser();

  if (isUserLoading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4">Authenticating user...</p>
      </div>
    );
  }

  if (user) {
    return <ReportEditor />;
  }

  return (
    <div className="flex h-dvh items-center justify-center">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="ml-4">Preparing editor...</p>
    </div>
  );
}
`,
  },
  {
    path: 'src/app/report/[id]/page.tsx',
    content: `'use client';
import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, notFound, useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  Bug,
  Calendar,
  MapPin,
  User,
  Tag,
  ClipboardList,
  Loader2,
  PlusCircle,
  Home,
  Pencil,
  Printer,
} from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { SeverityBadge } from '@/components/severity-badge';
import { Badge } from '@/components/ui/badge';
import type { Defect, Report } from '@/lib/types';
import {
  useDoc,
  useFirestore,
  useUser,
  useMemoFirebase,
  useCollection,
} from '@/firebase';
import { doc, collection, query, where } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import html2pdf from 'html2pdf.js';

function DefectItem({
  defect,
}: {
  defect: Defect & { createdAtDate?: Date };
}) {
  const [defectReportedDate, setDefectReportedDate] = useState('');
  useEffect(() => {
    if (defect?.createdAtDate) {
      setDefectReportedDate(format(defect.createdAtDate, 'PPP p'));
    }
  }, [defect]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">{defect.title}</CardTitle>
      </CardHeader>
      <CardContent>
        {defect.image && (
          <div className="mb-6">
            <Image
              src={defect.image}
              alt={defect.title}
              width={800}
              height={600}
              className="w-full rounded-lg object-cover"
              data-ai-hint={defect.imageHint}
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 text-sm sm:grid-cols-2 md:grid-cols-3">
          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 flex-shrink-0 text-primary" />
            <div>
              <p className="font-semibold">Date Reported</p>
              <p className="text-muted-foreground h-5">{defectReportedDate}</p>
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
            <ClipboardList className="h-5 w-5 flex-shrink-0 text-primary" />
            <div>
              <p className="font-semibold">Status</p>
              <Badge
                variant={defect.status === 'Closed' ? 'secondary' : 'default'}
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
  );
}

export default function ReportPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const firestore = useFirestore();
  const { user } = useUser();
  const reportContentRef = useRef<HTMLDivElement>(null);
  
  const reportDocRef = useMemoFirebase(
    () => (firestore && id ? doc(firestore, 'reports', id) : null),
    [firestore, id]
  );
  
  const {
    data: reportData,
    isLoading: isReportLoading,
    error: reportError,
  } = useDoc<Report>(reportDocRef);
  
  const [reportGeneratedDate, setReportGeneratedDate] = useState('');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  useEffect(() => {
    if (reportData) {
      setReportGeneratedDate(
        format(reportData.generationDate.toDate(), 'PPp')
      );
    } else {
      setReportGeneratedDate(format(new Date(), 'PPp'));
    }
  }, [reportData]);

  const defectsCollectionRef = useMemoFirebase(
    () => (user && firestore ? collection(firestore, 'users', user.uid, 'defects') : null),
    [user, firestore]
  );
  
  const defectsQuery = useMemoFirebase(
    () => (defectsCollectionRef && id ? query(defectsCollectionRef, where('reportId', '==', id)) : null),
    [defectsCollectionRef, id]
  );
  
  const { data: defectsData, isLoading: areDefectsLoading, error: defectsError } = useCollection<Omit<Defect, 'id'>>(defectsQuery);

  const defects = useMemo(() => {
    if (!defectsData) return [];
    return defectsData.map(defect => ({
      ...defect,
      createdAtDate: defect.createdAt ? defect.createdAt.toDate() : new Date(),
    }));
  }, [defectsData]);
  
  const handlePrint = () => {
    const element = reportContentRef.current;
    if (!element) return;
    setIsGeneratingPdf(true);
    const opt = {
      margin:       0.5,
      filename:     \`\${reportData?.reportName || 'report'}.pdf\`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    html2pdf().set(opt).from(element).outputPdf('bloburl').then((pdfUrl) => {
        setIsGeneratingPdf(false);
        window.open(pdfUrl, '_blank');
    }).catch(err => {
        setIsGeneratingPdf(false);
        console.error("Could not generate PDF", err);
    });
  };

  const isLoading = isReportLoading || areDefectsLoading;
  const error = reportError || defectsError;

  if (isLoading || !user) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-dvh items-center justify-center text-destructive">
        <p>Error loading report: {error.message}</p>
      </div>
    );
  }

  if (!reportData) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="mx-auto max-w-4xl mb-4 flex justify-end items-center gap-2">
        <Button
            onClick={handlePrint}
            disabled={isGeneratingPdf}
        >
            {isGeneratingPdf ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Printer className="mr-2 h-4 w-4" />}
            {isGeneratingPdf ? 'Generating...' : 'Save as PDF'}
        </Button>
        <Link href={\`/report/\${id}/edit\`} className={cn(buttonVariants({ variant: 'outline' }))}>
           <Pencil className="mr-2 h-4 w-4" /> Edit
        </Link>
        <Link href="/" className={cn(buttonVariants({ variant: 'outline' }))}>
          <Home className="mr-2 h-4 w-4" /> Dashboard
        </Link>
      </div>
      
      <main ref={reportContentRef} className="mx-auto max-w-4xl rounded-lg border bg-card shadow-lg">
        <header className="flex flex-col items-start gap-4 border-b p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-0">
          <div className="flex items-center gap-4">
            <ClipboardList className="h-10 w-10 text-primary" />
            <div>
              <h1 className="font-headline text-3xl font-bold">
                {reportData.reportName}
              </h1>
              <p className="text-muted-foreground">ID: {reportData.id}</p>
            </div>
          </div>
        </header>

        <div className="space-y-8 p-6 md:p-8">
          {defects.map((defect) => (
            <DefectItem key={defect.id} defect={defect} />
          ))}
           {defects.length === 0 && (
              <div className="text-center text-muted-foreground py-16">
                <p>No defects have been added to this report yet.</p>
                 <Button asChild variant="link">
                   <Link href={\`/report/\${id}/edit\`}>Add the first defect</Link>
                 </Button>
              </div>
           )}
        </div>
        <footer className="border-t p-6 text-center text-xs text-muted-foreground h-8">
          <p>Report generated by Defect Plus on {reportGeneratedDate}</p>
        </footer>
      </main>
    </div>
  );
}
`,
  },
  {
    path: 'src/app/report/new/page.tsx',
    content: `'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  collection,
  doc,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import { useFirestore, useUser } from '@/firebase';
import type { Defect, Report } from '@/lib/types';
import { DefectForm, emptyDefect } from '@/components/defect-form';
import { Button } from '@/components/ui/button';
import { Loader2, Plus, ArrowLeft, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function NewReportPage() {
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const [reportName, setReportName] = useState(
    \`New Report - \${new Date().toLocaleDateString()}\`
  );
  const [defects, setDefects] = useState<Defect[]>([]);
  const [selectedDefectIndex, setSelectedDefectIndex] = useState<
    number | 'new' | null
  >(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveDefect = async (
    data: Omit<Defect, 'id' | 'createdAt' | 'createdAtDate' | 'imageHint' | 'reportId' | 'updatedAt'>,
    defectId?: string // This will be an index for local state
  ) => {
    const newDefect: Defect = {
      ...data,
      id: defectId || \`temp-\${Date.now()}\`,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      reportId: '', // This will be set when the full report is saved
    };

    if (typeof selectedDefectIndex === 'number') {
      setDefects((prev) =>
        prev.map((d, i) => (i === selectedDefectIndex ? newDefect : d))
      );
    } else {
      setDefects((prev) => [...prev, newDefect]);
    }
    setSelectedDefectIndex(null);
  };

  const handleDeleteDefect = (index: number) => {
    setDefects((prev) => prev.filter((_, i) => i !== index));
    setSelectedDefectIndex(null);
  };

  const handleSaveReport = async () => {
    if (!user || !firestore) return;
    if (defects.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Cannot save empty report',
        description: 'Please add at least one defect.',
      });
      return;
    }
     if (!reportName.trim()) {
      toast({
        variant: 'destructive',
        title: 'Cannot save report without a name',
        description: 'Please provide a name for the report.',
      });
      return;
    }
    setIsSaving(true);
    const batch = writeBatch(firestore);

    // 1. Create the report document
    const reportRef = doc(collection(firestore, 'reports'));
    const defectIds: string[] = [];

    // 2. Create each defect document
    for (const defect of defects) {
      const defectRef = doc(collection(firestore, 'users', user.uid, 'defects'));
      defectIds.push(defectRef.id);
      const defectData: Omit<Defect, 'id' | 'createdAtDate'> = {
        ...defect,
        reportId: reportRef.id, // Link to the new report
        updatedAt: Timestamp.now(),
      };
      batch.set(defectRef, defectData);
    }
    
    const newReport: Omit<Report, 'id'> = {
      reportName: reportName.trim(),
      generationDate: Timestamp.now(),
      defectIds: defectIds,
      ownerId: user.uid,
    };
    batch.set(reportRef, newReport);

    batch.commit().then(() => {
        toast({
            title: 'Report Created!',
            description: 'Your new report has been saved successfully.',
        });
        router.push(\`/report/\${reportRef.id}/edit\`);
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: \`reports/\${reportRef.id} and associated defects\`,
            operation: 'create',
            requestResourceData: { report: newReport, defects: defects }
        });
        errorEmitter.emit('permission-error', permissionError);
    }).finally(() => {
        setIsSaving(false);
    });

  };

  const selectedDefect = useMemo(() => {
    if (typeof selectedDefectIndex === 'number') {
      return defects[selectedDefectIndex];
    }
    return null;
  }, [selectedDefectIndex, defects]);

  if (selectedDefectIndex !== null) {
    return (
      <div className="p-4 sm:p-8">
        <Button
          variant="ghost"
          onClick={() => setSelectedDefectIndex(null)}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Report Draft
        </Button>
        <DefectForm
          defect={selectedDefect}
          onSave={(data) => {
            if (typeof selectedDefectIndex === 'number') {
              handleSaveDefect(data, defects[selectedDefectIndex].id);
            } else {
              handleSaveDefect(data);
            }
          }}
          onCancel={() => setSelectedDefectIndex(null)}
          onDelete={() => {
            if (typeof selectedDefectIndex === 'number') {
              handleDeleteDefect(selectedDefectIndex);
            }
          }}
          isSaving={false} // Individual defect saving is local
        />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8">
      <div className="flex justify-between items-start sm:items-center mb-6 flex-col sm:flex-row gap-4">
        <div>
            <h1 className="font-headline text-3xl font-bold">Create New Report</h1>
            <div className="mt-4">
                <Label htmlFor="reportName">Report Name</Label>
                <Input 
                    id="reportName"
                    value={reportName}
                    onChange={(e) => setReportName(e.target.value)}
                    className="max-w-sm"
                />
            </div>
        </div>
        <div className="flex gap-2 self-end sm:self-center">
          <Button onClick={() => setSelectedDefectIndex('new')}>
            <Plus className="mr-2 h-4 w-4" /> Add Defect
          </Button>
          <Button onClick={handleSaveReport} disabled={isSaving}>
            {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Report
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {defects.map((defect, index) => (
          <div
            key={defect.id}
            className="border p-4 rounded-lg cursor-pointer hover:border-primary"
            onClick={() => setSelectedDefectIndex(index)}
          >
            <h3 className="font-bold">{defect.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {defect.description}
            </p>
          </div>
        ))}
        {defects.length === 0 && (
          <div className="col-span-full text-center py-16 text-muted-foreground border-2 border-dashed rounded-lg">
            <p>No defects added yet.</p>
            <Button variant="link" onClick={() => setSelectedDefectIndex('new')}>
              Add the first defect to this report.
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
`,
  },
  {
    path: 'src/app/signup/page.tsx',
    content: `'use client';

import { useState, useEffect } from 'react';
import { useAuth, useUser, useFirestore } from '@/firebase';
import { useRouter } from 'next/navigation';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  User,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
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
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { UserProfile } from '@/lib/types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Separator } from '@/components/ui/separator';

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 48 48"
    width="24px"
    height="24px"
    {...props}
  >
    <path
      fill="#FFC107"
      d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
    />
    <path
      fill="#FF3D00"
      d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
    />
    <path
      fill="#4CAF50"
      d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.657-3.356-11.303-8h-8.047v-0.009C8.305,35.036,15.425,44,24,44z"
    />
    <path
      fill="#1976D2"
      d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C42.022,35.242,44,30.038,44,24C44,22.659,43.862,21.35,43.611,20.083z"
    />
  </svg>
);

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [googleIsLoading, setGoogleIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();

  const createUserProfile = (user: User) => {
    if (!firestore) return;
    const userRef = doc(firestore, 'users', user.uid);
    const userProfile: UserProfile = {
      id: user.uid,
      email: user.email || '',
      subscriptionStatus: 'unpaid',
    };

    setDoc(userRef, userProfile, { merge: true }).catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: userRef.path,
        operation: 'create',
        requestResourceData: userProfile,
      });
      errorEmitter.emit('permission-error', permissionError);
    });
  };

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || user) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      createUserProfile(userCredential.user);
      router.push('/subscribe');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleIsLoading(true);
    setError(null);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      // This will create/update the user profile for both new and returning users
      createUserProfile(result.user);
      // The auth guard will handle redirection based on subscription status
    } catch (err: any) {
      setError(err.message);
    } finally {
      setGoogleIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Sign Up</CardTitle>
          <CardDescription>
            Enter your information to create an account.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Button
            variant="outline"
            onClick={handleGoogleSignIn}
            disabled={googleIsLoading || isLoading}
          >
            {googleIsLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <GoogleIcon className="mr-2 h-4 w-4" />
            )}
            Sign up with Google
          </Button>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>
          <form onSubmit={handleSignup} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button
              className="w-full"
              type="submit"
              disabled={isLoading || googleIsLoading}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign Up with Email
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex-col">
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link
              href="/login"
              className="underline underline-offset-4 hover:text-primary"
            >
              Log in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
`,
  },
  {
    path: 'src/app/subscribe/page.tsx',
    content: `'use client';

import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { doc, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Loader2, CheckCircle, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { UserProfile } from '@/lib/types';
import { useState, useEffect } from 'react';
import { AuthGuard } from '@/components/auth-guard';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

function SubscribePageContent() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const userDocRef = useMemoFirebase(
    () => (user && firestore ? doc(firestore, 'users', user.uid) : null),
    [user, firestore]
  );
  
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

  useEffect(() => {
    if (userProfile && userProfile.subscriptionStatus === 'paid') {
      router.push('/');
    }
  }, [userProfile, router]);


  if (isUserLoading || isProfileLoading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (userProfile && userProfile.subscriptionStatus === 'paid') {
    return (
       <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4">Redirecting...</p>
      </div>
    );
  }
  
  const handleSubscribe = async () => {
    if (!user || !userDocRef) return;

    setIsProcessing(true);
    
    const updatedData = { subscriptionStatus: 'paid' };

    setDoc(userDocRef, updatedData, { merge: true }).then(() => {
        toast({
            title: 'Payment Successful!',
            description: 'Welcome to Defect Plus!',
        });
        router.push('/');
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'update',
            requestResourceData: updatedData,
        });
        errorEmitter.emit('permission-error', permissionError);
    }).finally(() => {
        setIsProcessing(false);
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-headline">
            Unlock Defect Plus
          </CardTitle>
          <CardDescription>
            Choose a plan to get started.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="rounded-lg border-2 border-primary p-6">
                 <div className="flex justify-between items-baseline mb-6">
                    <h3 className="text-xl font-bold">Lifetime Access</h3>
                    <p className="text-3xl font-bold">$1.99</p>
                </div>
                <ul className="space-y-3 text-sm">
                    <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-primary" />
                        Unlimited Defect Tracking
                    </li>
                    <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-primary" />
                        AI-Powered Summaries
                    </li>
                    <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-primary" />
                        PDF Report Generation
                    </li>
                     <li className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-primary" />
                        Email Support
                    </li>
                </ul>
            </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleSubscribe} disabled={isProcessing}>
            {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Subscribe Now
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function SubscribePage() {
    return (
        <AuthGuard>
            <SubscribePageContent />
        </AuthGuard>
    )
}
`,
  },
  {
    path: 'src/components/FirebaseErrorListener.tsx',
    content: `'use client';

import { useState, useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * An invisible component that listens for globally emitted 'permission-error' events.
 * It throws any received error to be caught by Next.js's global-error.tsx.
 */
export function FirebaseErrorListener() {
  // Use the specific error type for the state for type safety.
  const [error, setError] = useState<FirestorePermissionError | null>(null);

  useEffect(() => {
    // The callback now expects a strongly-typed error, matching the event payload.
    const handleError = (error: FirestorePermissionError) => {
      // Set error in state to trigger a re-render.
      setError(error);
    };

    // The typed emitter will enforce that the callback for 'permission-error'
    // matches the expected payload type (FirestorePermissionError).
    errorEmitter.on('permission-error', handleError);

    // Unsubscribe on unmount to prevent memory leaks.
    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, []);

  // On re-render, if an error exists in state, throw it.
  if (error) {
    throw error;
  }

  // This component renders nothing.
  return null;
}
`,
  },
  {
    path: 'src/components/auth-guard.tsx',
    content: `'use client';

import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { UserProfile } from '@/lib/types';
import { User } from 'firebase/auth';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface AuthGuardProps {
  children: ReactNode;
}

// Function to create or update the user profile.
// It's placed here to be accessible within the AuthGuard's logic.
const createUserProfile = (firestore: any, user: User) => {
  if (!firestore || !user) return;

  const userRef = doc(firestore, 'users', user.uid);
  const userProfile: UserProfile = {
    id: user.uid,
    email: user.email || '',
    subscriptionStatus: 'unpaid', // Always default to unpaid on creation/check
  };

  // Use setDoc with merge:true to create or update without overwriting existing fields
  // if the document already exists (e.g., a returning Google sign-in user).
  setDoc(userRef, userProfile, { merge: true }).catch(async (serverError) => {
    const permissionError = new FirestorePermissionError({
      path: userRef.path,
      operation: 'write', // Covers both create and update
      requestResourceData: userProfile,
    });
    errorEmitter.emit('permission-error', permissionError);
  });
};


export function AuthGuard({ children }: AuthGuardProps) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const pathname = usePathname();
  const [authStatus, setAuthStatus] = useState<'loading' | 'routing' | 'finished'>('loading');

  const userDocRef = useMemoFirebase(
    () => (firestore && user?.uid ? doc(firestore, 'users', user.uid) : null),
    [firestore, user?.uid]
  );

  const { data: userProfile, isLoading: isProfileLoading } =
    useDoc<UserProfile>(userDocRef);

  useEffect(() => {
    const isAssetLoading = isUserLoading || (user && isProfileLoading);
    if (isAssetLoading) {
      setAuthStatus('loading');
      return;
    }
    
    setAuthStatus('routing');

    if (!user) {
      if (pathname !== '/login' && pathname !== '/signup') {
        router.push('/login');
      } else {
        setAuthStatus('finished');
      }
      return;
    }

    // User is authenticated. Now, check for their profile.
    if (!userProfile) {
      // This is a crucial moment. The user is logged in via Firebase Auth,
      // but their profile document doesn't exist in Firestore yet.
      // This happens right after a brand new sign-up (Email or Google).
      // We create the profile here.
      createUserProfile(firestore, user);
      
      // We stay in a "routing" or "loading" state, as the useDoc hook
      // will re-run and find the new profile, which will then trigger
      // the correct routing logic below.
      return; 
    }

    // After this point, user is authenticated AND has a profile.

    if (userProfile.subscriptionStatus === 'unpaid') {
      if (pathname !== '/subscribe' && pathname !== '/code') {
        router.push('/subscribe');
      } else {
        setAuthStatus('finished');
      }
      return;
    }

    if (userProfile.subscriptionStatus === 'paid') {
      if (pathname === '/login' || pathname === '/signup' || pathname === '/subscribe') {
        router.push('/');
      } else {
        setAuthStatus('finished');
      }
      return;
    }
    
  }, [user, isUserLoading, userProfile, isProfileLoading, router, pathname, firestore]);

  const isLoading = authStatus === 'loading' || authStatus === 'routing';

  if (isLoading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4">{authStatus === 'loading' ? 'Verifying access...' : 'Finalizing setup...'}</p>
      </div>
    );
  }
  
  // Allow access to /code even if unpaid
  if (pathname === '/code') {
    return <>{children}</>;
  }
  
  return <>{children}</>;
}
`,
  },
  {
    path: 'src/components/defect-form.tsx',
    content: `'use client';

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
  image: z.string().optional().nullable(),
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

  const imageValue = watch('image');

  useEffect(() => {
    const currentValues = isAddingNew ? emptyDefect : defect;
    reset(currentValues);
    setSuggestedCategories(currentValues?.categories ?? []);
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
        image: data.image || '',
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
            onImageSelect={(url) => {
              setValue('image', url, { shouldDirty: true });
            }}
            initialImage={imageValue}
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
`,
  },
  {
    path: 'src/components/image-upload.tsx',
    content: `'use client';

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

    const storageRef = ref(storage, \`defect_images/\${user.uid}/\${Date.now()}-\${file.name}\`);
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
        <p className="font-bold">Drop image to upload</p>      </div>
    </Card>
  );
}
`,
  },
  {
    path: 'src/firebase/client-provider.tsx',
    content: `'use client';

import React, { useMemo, type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const firebaseServices = useMemo(() => {
    // Initialize Firebase on the client side, once per component mount.
    return initializeFirebase();
  }, []); // Empty dependency array ensures this runs only once on mount

  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth}
      firestore={firebaseServices.firestore}
      storage={firebaseServices.storage}
    >
      {children}
    </FirebaseProvider>
  );
}
`,
  },
  {
    path: 'src/firebase/config.ts',
    content: `export const firebaseConfig = {
  "projectId": "studio-104454678-c4162",
  "appId": "1:83601425442:web:7f83c14d3c4bbb51f3767b",
  "apiKey": "AIzaSyBA001ZdFHSJqWslhf6dduPoeF9auVW77U",
  "authDomain": "studio-104454678-c4162.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "83601425442"
};
`,
  },
  {
    path: 'src/firebase/error-emitter.ts',
    content: `'use client';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * Defines the shape of all possible events and their corresponding payload types.
 * This centralizes event definitions for type safety across the application.
 */
export interface AppEvents {
  'permission-error': FirestorePermissionError;
}

// A generic type for a callback function.
type Callback<T> = (data: T) => void;

/**
 * A strongly-typed pub/sub event emitter.
 * It uses a generic type T that extends a record of event names to payload types.
 */
function createEventEmitter<T extends Record<string, any>>() {
  // The events object stores arrays of callbacks, keyed by event name.
  // The types ensure that a callback for a specific event matches its payload type.
  const events: { [K in keyof T]?: Array<Callback<T[K]>> } = {};

  return {
    /**
     * Subscribe to an event.
     * @param eventName The name of the event to subscribe to.
     * @param callback The function to call when the event is emitted.
     */
    on<K extends keyof T>(eventName: K, callback: Callback<T[K]>) {
      if (!events[eventName]) {
        events[eventName] = [];
      }
      events[eventName]?.push(callback);
    },

    /**
     * Unsubscribe from an event.
     * @param eventName The name of the event to unsubscribe from.
     * @param callback The specific callback to remove.
     */
    off<K extends keyof T>(eventName: K, callback: Callback<T[K]>) {
      if (!events[eventName]) {
        return;
      }
      events[eventName] = events[eventName]?.filter(cb => cb !== callback);
    },

    /**
     * Publish an event to all subscribers.
     * @param eventName The name of the event to emit.
     * @param data The data payload that corresponds to the event's type.
     */
    emit<K extends keyof T>(eventName: K, data: T[K]) {
      if (!events[eventName]) {
        return;
      }
      events[eventName]?.forEach(callback => callback(data));
    },
  };
}

// Create and export a singleton instance of the emitter, typed with our AppEvents interface.
export const errorEmitter = createEventEmitter<AppEvents>();
`,
  },
  {
    path: 'src/firebase/errors.ts',
    content: `'use client';
import { getAuth, type User } from 'firebase/auth';

type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete' | 'write';
  requestResourceData?: any;
};

interface FirebaseAuthToken {
  name: string | null;
  email: string | null;
  email_verified: boolean;
  phone_number: string | null;
  sub: string;
  firebase: {
    identities: Record<string, string[]>;
    sign_in_provider: string;
    tenant: string | null;
  };
}

interface FirebaseAuthObject {
  uid: string;
  token: FirebaseAuthToken;
}

interface SecurityRuleRequest {
  auth: FirebaseAuthObject | null;
  method: string;
  path: string;
  resource?: {
    data: any;
  };
}

/**
 * Builds a security-rule-compliant auth object from the Firebase User.
 * @param currentUser The currently authenticated Firebase user.
 * @returns An object that mirrors request.auth in security rules, or null.
 */
function buildAuthObject(currentUser: User | null): FirebaseAuthObject | null {
  if (!currentUser) {
    return null;
  }

  const token: FirebaseAuthToken = {
    name: currentUser.displayName,
    email: currentUser.email,
    email_verified: currentUser.emailVerified,
    phone_number: currentUser.phoneNumber,
    sub: currentUser.uid,
    firebase: {
      identities: currentUser.providerData.reduce((acc, p) => {
        if (p.providerId) {
          acc[p.providerId] = [p.uid];
        }
        return acc;
      }, {} as Record<string, string[]>),
      sign_in_provider: currentUser.providerData[0]?.providerId || 'custom',
      tenant: currentUser.tenantId,
    },
  };

  return {
    uid: currentUser.uid,
    token: token,
  };
}

/**
 * Builds the complete, simulated request object for the error message.
 * It safely tries to get the current authenticated user.
 * @param context The context of the failed Firestore operation.
 * @returns A structured request object.
 */
function buildRequestObject(context: SecurityRuleContext): SecurityRuleRequest {
  let authObject: FirebaseAuthObject | null = null;
  try {
    // Safely attempt to get the current user.
    const firebaseAuth = getAuth();
    const currentUser = firebaseAuth.currentUser;
    if (currentUser) {
      authObject = buildAuthObject(currentUser);
    }
  } catch {
    // This will catch errors if the Firebase app is not yet initialized.
    // In this case, we'll proceed without auth information.
  }

  return {
    auth: authObject,
    method: context.operation,
    path: \`/databases/(default)/documents/\${context.path}\`,
    resource: context.requestResourceData ? { data: context.requestResourceData } : undefined,
  };
}

/**
 * Builds the final, formatted error message for the LLM.
 * @param requestObject The simulated request object.
 * @returns A string containing the error message and the JSON payload.
 */
function buildErrorMessage(requestObject: SecurityRuleRequest): string {
  return \`Missing or insufficient permissions: The following request was denied by Firestore Security Rules:
\${JSON.stringify(requestObject, null, 2)}\`;
}

/**
 * A custom error class designed to be consumed by an LLM for debugging.
 * It structures the error information to mimic the request object
 * available in Firestore Security Rules.
 */
export class FirestorePermissionError extends Error {
  public readonly request: SecurityRuleRequest;

  constructor(context: SecurityRuleContext) {
    const requestObject = buildRequestObject(context);
    super(buildErrorMessage(requestObject));
    this.name = 'FirebaseError';
    this.request = requestObject;
  }
}
`,
  },
  {
    path: 'src/firebase/firestore/use-collection.tsx',
    content: `'use client';

import { useState, useEffect } from 'react';
import {
  Query,
  onSnapshot,
  DocumentData,
  FirestoreError,
  QuerySnapshot,
  CollectionReference,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/** Utility type to add an 'id' field to a given type T. */
export type WithId<T> = T & { id: string };

/**
 * Interface for the return value of the useCollection hook.
 * @template T Type of the document data.
 */
export interface UseCollectionResult<T> {
  data: WithId<T>[] | null; // Document data with ID, or null.
  isLoading: boolean;       // True if loading.
  error: FirestoreError | Error | null; // Error object, or null.
}

/* Internal implementation of Query:
  https://github.com/firebase/firebase-js-sdk/blob/c5f08a9bc5da0d2b0207802c972d53724ccef055/packages/firestore/src/lite-api/reference.ts#L143
*/
export interface InternalQuery extends Query<DocumentData> {
  _query: {
    path: {
      canonicalString(): string;
      toString(): string;
    }
  }
}

/**
 * React hook to subscribe to a Firestore collection or query in real-time.
 * Handles nullable references/queries.
 * 
 *
 * IMPORTANT! YOU MUST MEMOIZE the inputted memoizedTargetRefOrQuery or BAD THINGS WILL HAPPEN
 * use useMemo to memoize it per React guidence.  Also make sure that it's dependencies are stable
 * references
 *  
 * @template T Optional type for document data. Defaults to any.
 * @param {CollectionReference<DocumentData> | Query<DocumentData> | null | undefined} targetRefOrQuery -
 * The Firestore CollectionReference or Query. Waits if null/undefined.
 * @returns {UseCollectionResult<T>} Object with data, isLoading, error.
 */
export function useCollection<T = any>(
    memoizedTargetRefOrQuery: ((CollectionReference<DocumentData> | Query<DocumentData>) & {__memo?: boolean})  | null | undefined,
): UseCollectionResult<T> {
  type ResultItemType = WithId<T>;
  type StateDataType = ResultItemType[] | null;

  const [data, setData] = useState<StateDataType>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<FirestoreError | Error | null>(null);

  useEffect(() => {
    if (!memoizedTargetRefOrQuery) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    // Directly use memoizedTargetRefOrQuery as it's assumed to be the final query
    const unsubscribe = onSnapshot(
      memoizedTargetRefOrQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const results: ResultItemType[] = [];
        for (const doc of snapshot.docs) {
          results.push({ ...(doc.data() as T), id: doc.id });
        }
        setData(results);
        setError(null);
        setIsLoading(false);
      },
      (error: FirestoreError) => {
        // This logic extracts the path from either a ref or a query
        const path: string =
          memoizedTargetRefOrQuery.type === 'collection'
            ? (memoizedTargetRefOrQuery as CollectionReference).path
            : (memoizedTargetRefOrQuery as unknown as InternalQuery)._query.path.canonicalString()

        const contextualError = new FirestorePermissionError({
          operation: 'list',
          path,
        })

        setError(contextualError)
        setData(null)
        setIsLoading(false)

        // trigger global error propagation
        errorEmitter.emit('permission-error', contextualError);
      }
    );

    return () => unsubscribe();
  }, [memoizedTargetRefOrQuery]); // Re-run if the target query/reference changes.
  if(memoizedTargetRefOrQuery && !memoizedTargetRefOrQuery.__memo) {
    throw new Error(memoizedTargetRefOrQuery + ' was not properly memoized using useMemoFirebase');
  }
  return { data, isLoading, error };
}
`,
  },
  {
    path: 'src/firebase/firestore/use-doc.tsx',
    content: `'use client';
    
import { useState, useEffect } from 'react';
import {
  DocumentReference,
  onSnapshot,
  DocumentData,
  FirestoreError,
  DocumentSnapshot,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/** Utility type to add an 'id' field to a given type T. */
type WithId<T> = T & { id: string };

/**
 * Interface for the return value of the useDoc hook.
 * @template T Type of the document data.
 */
export interface UseDocResult<T> {
  data: WithId<T> | null; // Document data with ID, or null.
  isLoading: boolean;       // True if loading.
  error: FirestoreError | Error | null; // Error object, or null.
}

/**
 * React hook to subscribe to a single Firestore document in real-time.
 * Handles nullable references.
 * 
 * IMPORTANT! YOU MUST MEMOIZE the inputted memoizedTargetRefOrQuery or BAD THINGS WILL HAPPEN
 * use useMemo to memoize it per React guidence.  Also make sure that it's dependencies are stable
 * references
 *
 *
 * @template T Optional type for document data. Defaults to any.
 * @param {DocumentReference<DocumentData> | null | undefined} docRef -
 * The Firestore DocumentReference. Waits if null/undefined.
 * @returns {UseDocResult<T>} Object with data, isLoading, error.
 */
export function useDoc<T = any>(
  memoizedDocRef: DocumentReference<DocumentData> | null | undefined,
): UseDocResult<T> {
  type StateDataType = WithId<T> | null;

  const [data, setData] = useState<StateDataType>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<FirestoreError | Error | null>(null);

  useEffect(() => {
    if (!memoizedDocRef) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    // Optional: setData(null); // Clear previous data instantly

    const unsubscribe = onSnapshot(
      memoizedDocRef,
      (snapshot: DocumentSnapshot<DocumentData>) => {
        if (snapshot.exists()) {
          setData({ ...(snapshot.data() as T), id: snapshot.id });
        } else {
          // Document does not exist
          setData(null);
        }
        setError(null); // Clear any previous error on successful snapshot (even if doc doesn't exist)
        setIsLoading(false);
      },
      (error: FirestoreError) => {
        const contextualError = new FirestorePermissionError({
          operation: 'get',
          path: memoizedDocRef.path,
        })

        setError(contextualError)
        setData(null)
        setIsLoading(false)

        // trigger global error propagation
        errorEmitter.emit('permission-error', contextualError);
      }
    );

    return () => unsubscribe();
  }, [memoizedDocRef]); // Re-run if the memoizedDocRef changes.

  return { data, isLoading, error };
}
`,
  },
  {
    path: 'src/firebase/index.ts',
    content: `'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export function initializeFirebase() {
  if (!getApps().length) {
    // Important! initializeApp() is called without any arguments because Firebase App Hosting
    // integrates with the initializeApp() function to provide the environment variables needed to
    // populate the FirebaseOptions in production. It is critical that we attempt to call initializeApp()
    // without arguments.
    let firebaseApp;
    try {
      // Attempt to initialize via Firebase App Hosting environment variables
      firebaseApp = initializeApp();
    } catch (e) {
      // Only warn in production because it's normal to use the firebaseConfig to initialize
      // during development
      if (process.env.NODE_ENV === "production") {
        console.warn('Automatic initialization failed. Falling back to firebase config object.', e);
      }
      firebaseApp = initializeApp(firebaseConfig);
    }

    return getSdks(firebaseApp);
  }

  // If already initialized, return the SDKs with the already initialized App
  return getSdks(getApp());
}

export function getSdks(firebaseApp: FirebaseApp) {
  return {
    firebaseApp,
    auth: getAuth(firebaseApp),
    firestore: getFirestore(firebaseApp),
    storage: getStorage(firebaseApp),
  };
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
`,
  },
  {
    path: 'src/firebase/non-blocking-login.tsx',
    content: `'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  // Assume getAuth and app are initialized elsewhere
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): void {
  // CRITICAL: Call createUserWithEmailAndPassword directly. Do NOT use 'await createUserWithEmailAndPassword(...)'.
  createUserWithEmailAndPassword(authInstance, email, password);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
  // CRITICAL: Call signInWithEmailAndPassword directly. Do NOT use 'await signInWithEmailAndPassword(...)'.
  signInWithEmailAndPassword(authInstance, email, password);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}
`,
  },
  {
    path: 'src/firebase/non-blocking-updates.tsx',
    content: `'use client';
    
import {
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  CollectionReference,
  DocumentReference,
  SetOptions,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import {FirestorePermissionError} from '@/firebase/errors';

/**
 * Initiates a setDoc operation for a document reference.
 * Does NOT await the write operation internally.
 */
export function setDocumentNonBlocking(docRef: DocumentReference, data: any, options: SetOptions) {
  setDoc(docRef, data, options).catch(error => {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: docRef.path,
        operation: 'write', // or 'create'/'update' based on options
        requestResourceData: data,
      })
    )
  })
  // Execution continues immediately
}


/**
 * Initiates an addDoc operation for a collection reference.
 * Does NOT await the write operation internally.
 * Returns the Promise for the new doc ref, but typically not awaited by caller.
 */
export function addDocumentNonBlocking(colRef: CollectionReference, data: any) {
  const promise = addDoc(colRef, data)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: colRef.path,
          operation: 'create',
          requestResourceData: data,
        })
      )
    });
  return promise;
}


/**
 * Initiates an updateDoc operation for a document reference.
 * Does NOT await the write operation internally.
 */
export function updateDocumentNonBlocking(docRef: DocumentReference, data: any) {
  updateDoc(docRef, data)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data,
        })
      )
    });
}


/**
 * Initiates a deleteDoc operation for a document reference.
 * Does NOT await the write operation internally.
 */
export function deleteDocumentNonBlocking(docRef: DocumentReference) {
  deleteDoc(docRef)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete',
        })
      )
    });
}
`,
  },
  {
    path: 'src/firebase/provider.tsx',
    content: `'use client';

import React, { DependencyList, createContext, useContext, ReactNode, useMemo, useState, useEffect } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Firestore } from 'firebase/firestore';
import { FirebaseStorage } from 'firebase/storage';
import { Auth, User, onAuthStateChanged } from 'firebase/auth';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener'

interface FirebaseProviderProps {
  children: ReactNode;
  firebaseApp: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
  storage: FirebaseStorage;
}

// Internal state for user authentication
interface UserAuthState {
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

// Combined state for the Firebase context
export interface FirebaseContextState {
  areServicesAvailable: boolean; // True if core services (app, firestore, auth instance) are provided
  firebaseApp: FirebaseApp | null;
  firestore: Firestore | null;
  storage: FirebaseStorage | null;
  auth: Auth | null; // The Auth service instance
  // User authentication state
  user: User | null;
  isUserLoading: boolean; // True during initial auth check
  userError: Error | null; // Error from auth listener
}

// Return type for useFirebase()
export interface FirebaseServicesAndUser {
  firebaseApp: FirebaseApp;
  firestore: Firestore;
  storage: FirebaseStorage;
  auth: Auth;
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

// Return type for useUser() - specific to user auth state
export interface UserHookResult { // Renamed from UserAuthHookResult for consistency if desired, or keep as UserAuthHookResult
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

// React Context
export const FirebaseContext = createContext<FirebaseContextState | undefined>(undefined);

/**
 * FirebaseProvider manages and provides Firebase services and user authentication state.
 */
export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({
  children,
  firebaseApp,
  firestore,
  auth,
  storage,
}) => {
  const [userAuthState, setUserAuthState] = useState<UserAuthState>({
    user: null,
    isUserLoading: true, // Start loading until first auth event
    userError: null,
  });

  // Effect to subscribe to Firebase auth state changes
  useEffect(() => {
    if (!auth) { // If no Auth service instance, cannot determine user state
      setUserAuthState({ user: null, isUserLoading: false, userError: new Error("Auth service not provided.") });
      return;
    }

    setUserAuthState({ user: null, isUserLoading: true, userError: null }); // Reset on auth instance change

    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => { // Auth state determined
        setUserAuthState({ user: firebaseUser, isUserLoading: false, userError: null });
      },
      (error) => { // Auth listener error
        console.error("FirebaseProvider: onAuthStateChanged error:", error);
        setUserAuthState({ user: null, isUserLoading: false, userError: error });
      }
    );
    return () => unsubscribe(); // Cleanup
  }, [auth]); // Depends on the auth instance

  // Memoize the context value
  const contextValue = useMemo((): FirebaseContextState => {
    const servicesAvailable = !!(firebaseApp && firestore && auth && storage);
    return {
      areServicesAvailable: servicesAvailable,
      firebaseApp: servicesAvailable ? firebaseApp : null,
      firestore: servicesAvailable ? firestore : null,
      auth: servicesAvailable ? auth : null,
      storage: servicesAvailable ? storage : null,
      user: userAuthState.user,
      isUserLoading: userAuthState.isUserLoading,
      userError: userAuthState.userError,
    };
  }, [firebaseApp, firestore, auth, storage, userAuthState]);

  return (
    <FirebaseContext.Provider value={contextValue}>
      <FirebaseErrorListener />
      {children}
    </FirebaseContext.Provider>
  );
};

/**
 * Hook to access core Firebase services and user authentication state.
 * Throws error if core services are not available or used outside provider.
 */
export const useFirebase = (): FirebaseServicesAndUser => {
  const context = useContext(FirebaseContext);

  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider.');
  }

  if (!context.areServicesAvailable || !context.firebaseApp || !context.firestore || !context.auth || !context.storage) {
    throw new Error('Firebase core services not available. Check FirebaseProvider props.');
  }

  return {
    firebaseApp: context.firebaseApp,
    firestore: context.firestore,
    auth: context.auth,
    storage: context.storage,
    user: context.user,
    isUserLoading: context.isUserLoading,
    userError: context.userError,
  };
};

/** Hook to access Firebase Auth instance. */
export const useAuth = (): Auth => {
  const { auth } = useFirebase();
  return auth;
};

/** Hook to access Firestore instance. */
export const useFirestore = (): Firestore => {
  const { firestore } = useFirebase();
  return firestore;
};

/** Hook to access Firebase Storage instance. */
export const useStorage = () => {
    const { storage } = useFirebase();
    return storage;
};

/** Hook to access Firebase App instance. */
export const useFirebaseApp = (): FirebaseApp => {
  const { firebaseApp } = useFirebase();
  return firebaseApp;
};

type MemoFirebase <T> = T & {__memo?: boolean};

export function useMemoFirebase<T>(factory: () => T, deps: DependencyList): T | (MemoFirebase<T>) {
  const memoized = useMemo(factory, deps);
  
  if(typeof memoized !== 'object' || memoized === null) return memoized;
  (memoized as MemoFirebase<T>).__memo = true;
  
  return memoized;
}

/**
 * Hook specifically for accessing the authenticated user's state.
 * This provides the User object, loading status, and any auth errors.
 * @returns {UserHookResult} Object with user, isUserLoading, userError.
 */
export const useUser = (): UserHookResult => { // Renamed from useAuthUser
  const { user, isUserLoading, userError } = useFirebase(); // Leverages the main hook
  return { user, isUserLoading, userError };
};
`,
  },
  {
    path: 'src/lib/data.ts',
    content: `import type { Defect } from '@/lib/types';

// This file is no longer the source of truth for defects,
// as data is now fetched from Firestore.
// The initialDefects array is kept for reference and is now empty.
export const initialDefects: Defect[] = [];
`,
  },
  {
    path: 'src/lib/placeholder-images.json',
    content: `{
  "placeholderImages": [
    {
      "id": "cracked-wall",
      "description": "A long crack running down a white-painted interior wall.",
      "imageUrl": "https://images.unsplash.com/photo-1668079254925-42ab083d11b6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxjcmFja2VkJTIwd2FsbHxlbnwwfHx8fDE3NjE2NDU5MjV8MA&ixlib=rb-4.1.0&q=80&w=1080",
      "imageHint": "cracked wall"
    },
    {
      "id": "leaking-pipe",
      "description": "Water dripping from a rusty pipe under a sink.",
      "imageUrl": "https://images.unsplash.com/photo-1613690168541-992f5e5d9ae0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw5fHxsZWFraW5nJTIwcGlwZXxlbnwwfHx8fDE3NjE1NTg3MDB8MA&ixlib=rb-4.1.0&q=80&w=1080",
      "imageHint": "leaking pipe"
    },
    {
      "id": "faulty-wiring",
      "description": "Exposed and tangled electrical wires in a junction box.",
      "imageUrl": "https://images.unsplash.com/photo-1759052863019-667ba771b6f6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw4fHxleHBvc2VkJTIwd2lyZXN8ZW58MHx8fHwxNzYxNjQ1OTI1fDA&ixlib=rb-4.1.0&q=80&w=1080",
      "imageHint": "exposed wires"
    },
    {
      "id": "broken-tile",
      "description": "A shattered ceramic floor tile in a kitchen.",
      "imageUrl": "https://images.unsplash.com/photo-1739175680020-4226ae9e55f4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw0fHxicm9rZW4lMjB0aWxlfGVufDB8fHx8MTc2MTY0NTkyNXww&ixlib=rb-4.1.0&q=80&w=1080",
      "imageHint": "broken tile"
    },
    {
      "id": "new-defect-placeholder",
      "description": "Placeholder for a new defect image.",
      "imageUrl": "https://images.unsplash.com/photo-1426927308491-66380b6a9936f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxMHx8Y29uc3RydWN0aW9uJTIwdG9vbHN8ZW58MHx8fHwxNzYxNjQ1OTI1fDA&ixlib=rb-4.1.0&q=80&w=1080",
      "imageHint": "construction tools"
    }
  ]
}`,
  },
  {
    path: 'src/lib/placeholder-images.ts',
    content: `import data from './placeholder-images.json';

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

export const PlaceHolderImages: ImagePlaceholder[] = data.placeholderImages;
`,
  },
  {
    path: 'src/lib/types.ts',
    content: `import { Timestamp } from 'firebase/firestore';

export type Severity = 'Low' | 'Medium' | 'High' | 'Critical';

export type Defect = {
  id: string;
  title: string;
  description: string;
  location: string;
  severity: Severity;
  assignee?: string;
  image: string;
  imageHint: string;
  status: 'Open' | 'In Progress' | 'Closed';
  createdAt: Timestamp; // Changed to Firestore Timestamp
  updatedAt: Timestamp;
  categories?: string[];
  reportId: string; // Foreign key to the Report
  // This will be used on the client side after converting the Timestamp
  createdAtDate?: Date;
};

export type Report = {
  id: string;
  reportName: string;
  generationDate: Timestamp;
  defectIds: string[];
  ownerId: string; // The user who created the report.
};

export type UserProfile = {
  id: string;
  email: string;
  subscriptionStatus: 'unpaid' | 'paid';
};
`,
  },
  {
    path: 'storage.rules',
    content: `rules_version = '2';

service firebase.storage {
  match /b/{bucket}/o {
    // Allow users to upload images to a folder corresponding to their user ID
    match /defect_images/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
`,
  },
  {
    path: 'tailwind.config.ts',
    content: `import type { Config } from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        body: ['"PT Sans"', 'sans-serif'],
        headline: ['"Space Grotesk"', 'sans-serif'],
        code: ['monospace'],
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar-background))',
          foreground: 'hsl(var(--sidebar-foreground))',
          primary: 'hsl(var(--sidebar-primary))',
          'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
          accent: 'hsl(var(--sidebar-accent))',
          'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
          border: 'hsl(var(--sidebar-border))',
          ring: 'hsl(var(--sidebar-ring))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0',
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: '0',
          },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;
`,
  },
  {
    path: 'tsconfig.json',
    content: `{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
`,
  },
];
`},
];
