import { Dashboard } from '@/components/dashboard';

export default function DefectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <Dashboard>{children}</Dashboard>;
}
