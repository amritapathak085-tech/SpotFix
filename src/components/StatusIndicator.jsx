import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  Wrench,
} from 'lucide-react';

const STATUS_CONFIG = {
  Reported: {
    icon: AlertCircle,
    textClass: 'text-sky-300',
    label: 'Reported',
  },
  'In Review': {
    icon: Eye,
    textClass: 'text-cyan-300',
    label: 'In Review',
  },
  Dispatched: {
    icon: Wrench,
    textClass: 'text-amber-300',
    label: 'Dispatched',
  },
  Resolved: {
    icon: CheckCircle2,
    textClass: 'text-emerald-300',
    label: 'Resolved',
  },
};

const PRIORITY_CONFIG = {
  Critical: {
    icon: AlertTriangle,
    textClass: 'text-rose-400',
    label: 'Critical Priority',
  },
  High: {
    icon: AlertCircle,
    textClass: 'text-amber-300',
    label: 'High Priority',
  },
  Medium: {
    icon: Clock,
    textClass: 'text-slate-300',
    label: 'Medium Priority',
  },
  Low: {
    icon: Clock,
    textClass: 'text-slate-400',
    label: 'Low Priority',
  },
};

export function StatusIndicator({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.Reported;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${config.textClass} whitespace-nowrap`}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  );
}

export function PriorityIndicator({ priority, compact = false }) {
  const config = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.Medium;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${config.textClass} whitespace-nowrap`}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{compact ? priority : config.label}</span>
    </span>
  );
}
