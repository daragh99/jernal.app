import { Alert, Button } from '@mui/material';

interface ErrorAlertProps {
  message?: string;
  onRetry?: () => void;
}

export default function ErrorAlert({
  message = 'Something went wrong. Please try again.',
  onRetry,
}: ErrorAlertProps) {
  return (
    <Alert
      severity="error"
      action={
        onRetry ? (
          <Button color="inherit" size="small" onClick={onRetry}>
            Retry
          </Button>
        ) : undefined
      }
    >
      {message}
    </Alert>
  );
}
