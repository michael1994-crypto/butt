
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
    "reasoning": "The Firestore data structure is designed to ensure security, scalability, and ease of debugging, adhering to the core design principles of Authorization Independence, Clarity of Intent, DBAC (Database-Based Access Control), and QAPs (Rules are not Filters). It also adheres to the principle that all documents in a single collection must share a homogeneous security posture. \n\n1.  **Authorization Independence:** Achieved primarily through denormalization. The structure avoids \`get()\` calls in security rules by including necessary authorization data directly within documents, especially for collaborative data.\n\n2.  **Clarity of Intent:** The structure clearly defines the purpose of each collection and document, making it easier to understand and debug security rules.\n\n3.  **DBAC (No Custom Claims):** User roles will be stored directly in the \`/users/{userId}\` document. Security rules will rely solely on \`request.auth.uid\` and the data within the user document, avoiding complex custom claims.\n\n4.  **QAPs (Rules are not Filters):**  The data structure allows for secure \`list\` operations.  Path-based ownership and membership maps, combined with clear segregation of data, ensure that rules can efficiently filter data without exposing unauthorized information.\n\nThe structure includes collections for \`users\`, \`images\`, \`payments\`, and \`defectReports\`. Defect reports are created under the users collection which supports the principle of path based ownership and helps simplify security rules."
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
    content: `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /users/{userId} {
      allow create: if isSignedIn() && isOwner(userId);
      allow get, update, delete: if isSignedIn() && isOwner(userId);
      allow list: if false; 
    }

    match /users/{userId}/defects/{defectId} {
      allow read, write: if isSignedIn() && isOwner(userId);
    }
    
    match /reports/{reportId} {
        allow create: if isSignedIn() && request.resource.data.ownerId == request.auth.uid;
        allow get, list, update, delete: if isSignedIn() && resource.data.ownerId == request.auth.uid;
    }

    match /images/{imageId} {
      allow get: if true;
      allow list: if true;
      allow create, update, delete: if isSignedIn();
    }
    
    match /payments/{paymentId} {
      allow get: if true;
      allow list: if true;
      allow create, update, delete: if isSignedIn();
    }
  }

  // Helper functions
  function isSignedIn() {
    return request.auth != null;
  }

  function isOwner(userId) {
    return request.auth.uid == userId;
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
    path: 'src/app/code/page.tsx',
    content: `
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { allFiles } from '@/lib/all-files';

export default function CodePage() {
  return (
    <div className="p-4 sm:p-8 font-code">
      <h1 className="font-headline text-3xl font-bold mb-8">
        Application Source Code
      </h1>
      <div className="space-y-8">
        {allFiles.map((file) => (
          <Card key={file.path}>
            <CardHeader>
              <CardTitle className="text-lg font-mono break-all">{file.path}</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="p-4 bg-muted rounded-md overflow-x-auto text-sm">
                <code>{file.content}</code>
              </pre>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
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
    content: `import { Dashboard } from '@/components/dashboard';

export default function HomePage() {
  return (
      <Dashboard />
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
        <Button variant="ghost" onClick={()={() => setSelectedDefectId(null)} className="mb-4">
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

import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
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

  const handleSubscribe = async () => {
    if (!user || !userDocRef) return;

    setIsProcessing(true);
    
    const updatedData = { subscriptionStatus: 'paid' };

    setDoc(userDocRef, updatedData, { merge: true }).then(() => {
        toast({
            title: 'Payment Successful!',
            description: "Welcome to Defect Plus! You'll be redirected shortly.",
        });
        router.push('/');
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'update',
            requestResourceData: updatedData,
        });
        errorEmitter.emit('permission-error', permissionError);
        setIsProcessing(false);
    });
  };

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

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
            {isProcessing ? 'Processing...' : 'Subscribe Now'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function SubscribePage() {
    return (
        <SubscribePageContent />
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

const createUserProfile = (firestore: any, user: User) => {
  if (!firestore || !user) return;
  const userRef = doc(firestore, 'users', user.uid);
  const userProfile: UserProfile = {
    id: user.uid,
    email: user.email || '',
    subscriptionStatus: 'unpaid',
  };
  setDoc(userRef, userProfile, { merge: true }).catch(async (serverError) => {
    const permissionError = new FirestorePermissionError({
      path: userRef.path,
      operation: 'write',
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
  const [isRouting, setIsRouting] = useState(true);

  const userDocRef = useMemoFirebase(
    () => (firestore && user?.uid ? doc(firestore, 'users', user.uid) : null),
    [firestore, user?.uid]
  );

  const { data: userProfile, isLoading: isProfileLoading } =
    useDoc<UserProfile>(userDocRef);

  useEffect(() => {
    const isAuthPage = pathname === '/login' || pathname === '/signup';
    const isPublicPage = isAuthPage || pathname === '/code';
    const isSubscribePage = pathname === '/subscribe';

    // Wait until both auth and profile loading are complete
    if (isUserLoading || (user && isProfileLoading)) {
      setIsRouting(true);
      return;
    }
    
    // CASE 1: User is not authenticated
    if (!user) {
      if (!isPublicPage) {
        router.push('/login');
      } else {
        setIsRouting(false);
      }
      return;
    }

    // After this, user IS authenticated.

    // CASE 2: New user, profile doesn't exist yet. Create it and wait.
    if (!userProfile) {
        createUserProfile(firestore, user);
        // We stay in a loading state. The useDoc hook will re-run once the profile is created.
        setIsRouting(true); 
        return; 
    }

    // After this, user profile IS available.

    // CASE 3: User is on an auth page (login/signup). Redirect them away.
    if (isAuthPage) {
      router.push('/');
      setIsRouting(true); // Start routing
      return;
    }

    // CASE 4: User is unpaid.
    if (userProfile.subscriptionStatus === 'unpaid') {
      if (!isSubscribePage && !isPublicPage) {
        router.push('/subscribe');
        setIsRouting(true); // Start routing
      } else {
        // They are on an allowed page for unpaid users.
        setIsRouting(false);
      }
      return;
    }

    // CASE 5: User is paid.
    if (userProfile.subscriptionStatus === 'paid') {
      // If they are on the subscribe page, send them to the dashboard.
      if (isSubscribePage) {
        router.push('/');
        setIsRouting(true); // Start routing
      } else {
        // They are on a valid page for a paid user.
        setIsRouting(false);
      }
      return;
    }

    // Fallback case
    setIsRouting(false);

  }, [user, isUserLoading, userProfile, isProfileLoading, router, pathname, firestore]);

  if (isRouting) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4">Verifying access...</p>
      </div>
    );
  }

  return <>{children}</>;
}
`,
  },
  {
    path: 'src/components/dashboard.tsx',
    content: `'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ClipboardList,
  Plus,
  Upload,
  Download,
  Loader2,
  Trash2,
  Settings,
  Database,
  LogOut,
  RefreshCw,
  FilePlus,
  FlaskConical,
  Code,
} from 'lucide-react';
import {
  useFirestore,
  useUser,
  useAuth,
  useMemoFirebase,
  useCollection,
} from '@/firebase';
import {
  collection,
  writeBatch,
  getDocs,
  onSnapshot,
  Query,
  DocumentData,
  CollectionReference,
  FirestoreError,
  QuerySnapshot,
  query,
  orderBy,
  Timestamp,
  doc,
  setDoc,
  addDoc,
  where,
} from 'firebase/firestore';
import type { Defect, Report } from '@/lib/types';
import { ReportList } from '@/components/report-list';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { WithId } from '@/firebase/firestore/use-collection';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { signOut } from 'firebase/auth';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


// Custom hook to fetch reports
function useReports() {
  const firestore = useFirestore();
  const { user } = useUser();

  const reportsCollectionRef = useMemoFirebase(
    () => (firestore ? collection(firestore, 'reports') : null),
    [firestore]
  );
  
  const reportsQuery = useMemoFirebase(
    () => (reportsCollectionRef && user?.uid ? query(reportsCollectionRef, where('ownerId', '==', user.uid)) : null),
    [reportsCollectionRef, user]
  );

  const {data, isLoading, error} = useCollection<Report>(reportsQuery);
  
  return { reports: data, isLoading, error };
}


export function Dashboard() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  
  const { reports, isLoading: reportsLoading, error: reportsError } = useReports();
  const [isCreatingReport, setIsCreatingReport] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreateReport = async () => {
    router.push('/report/new');
  };


  const handleBackup = () => {
    // This would need to be updated to backup reports and their defects
    console.log('Backup functionality needs to be updated.');
  };
  

  const handleRestore = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('Restore functionality needs Firestore implementation.');
  };

  const handleClearAll = async () => {
    if (!firestore || !user) return;
    try {
      const reportsQuery = query(collection(firestore, 'reports'), where('ownerId', '==', user.uid));
      const defectsQuery = collection(firestore, 'users', user.uid, 'defects');
      
      const reportsSnapshot = await getDocs(reportsQuery);
      const defectsSnapshot = await getDocs(defectsQuery);
      
      const batch = writeBatch(firestore);
      const deletedPaths: string[] = [];

      reportsSnapshot.forEach(doc => {
        batch.delete(doc.ref);
        deletedPaths.push(doc.ref.path);
      });
      defectsSnapshot.forEach(doc => {
        batch.delete(doc.ref);
        deletedPaths.push(doc.ref.path);
      });
      
      await batch.commit();

      toast({
        title: 'Success',
        description: 'All reports and defects have been deleted.',
      });
    } catch (error) {
      const permissionError = new FirestorePermissionError({
          path: \`All data for user \${user.uid}\`,
          operation: 'delete',
      });
      errorEmitter.emit('permission-error', permissionError);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.error('Error signing out:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not sign out. Please try again.',
      });
    }
  };

  const handleResetSubscription = async () => {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not reset subscription status. User not found.',
      });
      return;
    }
    const userRef = doc(firestore, 'users', user.uid);
    setDoc(userRef, { subscriptionStatus: 'unpaid' }, { merge: true }).then(() => {
        toast({
            title: 'Subscription Reset',
            description: 'Your account has been reset. You can now test the payment flow again.',
        });
        // The AuthGuard will automatically redirect to /subscribe
    }).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: userRef.path,
            operation: 'update',
            requestResourceData: { subscriptionStatus: 'unpaid' }
        });
        errorEmitter.emit('permission-error', permissionError);
    });
  };

  const reportsWithDate = useMemo(() =>
    (reports || [])
      .map((r) => ({
        ...r,
        generationDateDate: r.generationDate ? (r.generationDate as Timestamp).toDate() : new Date(),
      }))
      // Sort on the client side
      .sort((a, b) => b.generationDateDate.getTime() - a.generationDateDate.getTime()), 
  [reports]);

  if (reportsLoading) {
    return (
      <div className="flex h-dvh w-full flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading Your Reports...</p>
      </div>
    );
  }

  return (
    <div className="flex h-dvh w-full flex-col">
      <div className="grid h-dvh grid-rows-[auto_1fr] bg-card font-body text-foreground">
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-6 shadow-sm">
          <div className="flex items-center gap-3">
            <ClipboardList className="h-8 w-8 text-primary" />
            <h1 className="font-headline text-2xl font-bold">
              <Link href="/">Defect Plus</Link>
            </h1>
          </div>
          <div className="flex items-center gap-4">
             <Button asChild variant="outline">
                <Link href="/code">
                  <Code className="mr-2 h-4 w-4" /> View Source Code
                </Link>
             </Button>
            <p className="text-sm text-muted-foreground hidden sm:block">{user?.email}</p>
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                 <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.photoURL || undefined} alt={user?.displayName || ''} />
                    <AvatarFallback>{user?.email?.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleResetSubscription}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Reset Subscription
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="grid grid-cols-1 overflow-hidden md:grid-cols-[380px_1fr]">
          <div className="flex flex-col border-r">
            <div className="flex h-16 shrink-0 items-center justify-between border-b px-4">
              <div className="flex items-center gap-2">
                 <Button onClick={handleCreateReport} disabled={isCreatingReport}>
                  {isCreatingReport ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <FilePlus className="mr-2 h-4 w-4" />
                  )}
                  New Report
                </Button>
              </div>
              <AlertDialog>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon">
                      <Settings className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={handleBackup} disabled>
                      <Download className="mr-2 h-4 w-4" />
                      Backup Data
                    </DropdownMenuItem>
                     <DropdownMenuItem
                      onClick={() => fileInputRef.current?.click()}
                      disabled
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Restore Data
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <AlertDialogTrigger asChild>
                      <DropdownMenuItem
                        className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                        disabled={!reports || reports.length === 0}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Clear All Data
                      </DropdownMenuItem>
                    </AlertDialogTrigger>
                  </DropdownMenuContent>
                </DropdownMenu>

                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete
                      all {reports?.length || 0} reports and their associated defects.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleClearAll}>
                      Delete All
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
            <main className="flex-1 overflow-y-auto">
              <ReportList reports={reportsWithDate} />
               <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleRestore}
                  className="hidden"
                  accept="application/json"
                />
            </main>
          </div>
           <div className="hidden md:flex items-center justify-center bg-gray-50/50">
             <div className="text-center text-gray-500">
               <p>Select a report to see details or</p>
               <Button onClick={handleCreateReport} variant="link" className="px-1" disabled={isCreatingReport}>
                create a new one.
               </Button>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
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
  }
]
