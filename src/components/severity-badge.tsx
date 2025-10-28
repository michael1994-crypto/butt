import type { Severity } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  ShieldAlert,
  TriangleAlert,
  Shield,
  ShieldCheck,
} from 'lucide-react';

interface SeverityBadgeProps {
  severity: Severity;
  className?: string;
}

const severityConfig = {
  Low: {
    icon: ShieldCheck,
    color: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800',
  },
  Medium: {
    icon: Shield,
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-800',
  },
  High: {
    icon: TriangleAlert,
    color: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/50 dark:text-orange-300 dark:border-orange-800',
  },
  Critical: {
    icon: ShieldAlert,
    color: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-300 dark:border-red-800',
  },
};

export function SeverityBadge({ severity, className }: SeverityBadgeProps) {
  const config = severityConfig[severity];
  const Icon = config.icon;

  return (
    <Badge className={cn('gap-1.5', config.color, className)}>
      <Icon className="h-3.5 w-3.5" />
      <span>{severity}</span>
    </Badge>
  );
}
