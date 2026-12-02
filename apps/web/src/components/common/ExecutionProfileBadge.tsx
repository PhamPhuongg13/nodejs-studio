import { Shield } from 'lucide-react';
import type { ExecutionProfile } from '@nodejs-studio/shared';

const PROFILE_LABELS: Record<ExecutionProfile, string> = {
  'pure-js': 'PURE-JS SANDBOX',
  'node-core': 'NODE-CORE SANDBOX',
  'http-sandbox': 'HTTP SANDBOX',
  'express-sandbox': 'EXPRESS-5 SANDBOX',
  'sqlite-lab': 'SQLITE-LAB',
  'local-lab': 'LOCAL-LAB SANDBOX',
};

interface ExecutionProfileBadgeProps {
  profile: ExecutionProfile;
}

export function ExecutionProfileBadge({ profile }: ExecutionProfileBadgeProps) {
  const label = PROFILE_LABELS[profile] ?? profile.toUpperCase();
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold tracking-wider uppercase shrink-0"
      style={{
        backgroundColor: 'var(--status-success-bg)',
        color: 'var(--status-success-text)',
        borderColor: 'var(--status-success-border)',
      }}
      title={`Chạy trong tiến trình Node 24 cô lập (${profile})`}
    >
      <Shield className="h-3 w-3" />
      <span>{label}</span>
    </span>
  );
}
