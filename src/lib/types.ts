import { Timestamp } from 'firebase/firestore';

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
