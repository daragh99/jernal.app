import { Chip } from '@mui/material';

const STATUS_COLORS: Record<string, 'default' | 'info' | 'warning' | 'success' | 'error'> = {
  received: 'default',
  under_consideration: 'info',
  reviewed: 'warning',
  accepted: 'success',
  rejected: 'error',
};

interface StatusChipProps {
  status: string;
  size?: 'small' | 'medium';
}

export default function StatusChip({ status, size = 'small' }: StatusChipProps) {
  return (
    <Chip
      label={status.replace(/_/g, ' ')}
      color={STATUS_COLORS[status] || 'default'}
      size={size}
      sx={{ textTransform: 'capitalize' }}
    />
  );
}
