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
  createdAt: Date;
  categories?: string[];
};
