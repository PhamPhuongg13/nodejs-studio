import { BookOpenCheck, CheckCircle2, Circle, Eye, TerminalSquare } from 'lucide-react';
import type { LessonStatus } from '@nodejs-studio/shared';

interface StatusIconProps {
  status: LessonStatus;
  size?: number;
}

const STATUS_LABELS: Record<LessonStatus, string> = {
  not_started: 'Chưa học',
  viewed: 'Đã xem',
  studied: 'Đã học lý thuyết',
  practiced: 'Đã pass code tests',
  mastered: 'Đã thành thạo (Mastered)',
};

export function getStatusLabel(status: LessonStatus): string {
  return STATUS_LABELS[status];
}

export function StatusIcon({ status, size = 14 }: StatusIconProps) {
  const title = STATUS_LABELS[status];
  if (status === 'mastered') {
    return (
      <span title={title} className="inline-flex shrink-0">
        <CheckCircle2
          size={size}
          style={{ color: 'var(--status-success-text)' }}
          aria-label={title}
        />
      </span>
    );
  }
  if (status === 'practiced') {
    return (
      <span title={title} className="inline-flex shrink-0">
        <TerminalSquare
          size={size}
          style={{ color: 'var(--accent-nav)' }}
          aria-label={title}
        />
      </span>
    );
  }
  if (status === 'studied') {
    return (
      <span title={title} className="inline-flex shrink-0">
        <BookOpenCheck
          size={size}
          style={{ color: 'var(--accent-nav)' }}
          aria-label={title}
        />
      </span>
    );
  }
  if (status === 'viewed') {
    return (
      <span title={title} className="inline-flex shrink-0">
        <Eye
          size={size}
          style={{ color: 'var(--text-secondary)' }}
          aria-label={title}
        />
      </span>
    );
  }
  return (
    <span title={title} className="inline-flex shrink-0">
      <Circle
        size={size}
        style={{ color: 'var(--text-muted)' }}
        aria-label={title}
      />
    </span>
  );
}
