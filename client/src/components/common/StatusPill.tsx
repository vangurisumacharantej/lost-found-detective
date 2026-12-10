import type { FC } from 'react';
import type {
  ConfidenceTier,
  ItemReportType,
  ItemStatus,
  RecoveryRequestStatus,
} from '../../types/domain';

interface BadgeProps {
  label: string;
  tone: 'blue' | 'green' | 'yellow' | 'red' | 'neutral';
  dot?: boolean;
}

const TONE_CLASSES: Record<BadgeProps['tone'], string> = {
  blue: 'bg-[#4285F4]/10 text-[#1A73E8] border-[#4285F4]/20',
  green: 'bg-[#34A853]/10 text-[#1E7E34] border-[#34A853]/25',
  yellow: 'bg-[#FBBC05]/15 text-[#9A6700] border-[#FBBC05]/30',
  red: 'bg-[#EA4335]/10 text-[#C5221F] border-[#EA4335]/20',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

const DOT_CLASSES: Record<BadgeProps['tone'], string> = {
  blue: 'bg-[#4285F4]',
  green: 'bg-[#34A853]',
  yellow: 'bg-[#FBBC05]',
  red: 'bg-[#EA4335]',
  neutral: 'bg-slate-400',
};

export const StatusPill: FC<BadgeProps> = ({ label, tone, dot = false }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5 ${TONE_CLASSES[tone]}`}
  >
    {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[tone]}`} />}
    {label}
  </span>
);

export const ItemTypeBadge: FC<{ type: ItemReportType }> = ({ type }) => (
  <StatusPill
    label={type === 'lost' ? 'Lost Item' : 'Found Item'}
    tone={type === 'lost' ? 'red' : 'green'}
    dot
  />
);

export const ItemStatusBadge: FC<{ status: ItemStatus }> = ({ status }) => {
  switch (status) {
    case 'active':
      return <StatusPill label="Active Listing" tone="neutral" />;
    case 'matching':
      return <StatusPill label="Candidates Found" tone="blue" dot />;
    case 'claim_pending':
      return <StatusPill label="Verification Pending" tone="yellow" dot />;
    case 'resolved':
      return <StatusPill label="Returned" tone="green" dot />;
  }
};

export const ConfidenceTierBadge: FC<{ tier: ConfidenceTier }> = ({ tier }) => {
  switch (tier) {
    case 'strong':
      return <StatusPill label="Strong Candidate" tone="blue" />;
    case 'moderate':
      return <StatusPill label="Moderate Candidate" tone="yellow" />;
    case 'possible':
      return <StatusPill label="Possible Candidate" tone="neutral" />;
  }
};

export const RecoveryStatusBadge: FC<{ status: RecoveryRequestStatus }> = ({
  status,
}) => {
  switch (status) {
    case 'pending_verification':
      return <StatusPill label="Pending Verification" tone="yellow" dot />;
    case 'under_review':
      return <StatusPill label="Under Review" tone="blue" dot />;
    case 'meetup_scheduled':
      return <StatusPill label="Pickup Scheduled" tone="blue" dot />;
    case 'approved':
      return <StatusPill label="Approved" tone="green" dot />;
    case 'returned':
      return <StatusPill label="Safely Returned" tone="green" dot />;
    case 'declined':
      return <StatusPill label="Declined" tone="red" />;
  }
};
