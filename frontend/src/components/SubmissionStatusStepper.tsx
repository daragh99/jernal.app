import { Stepper, Step, StepLabel } from '@mui/material';

const STEPS = ['received', 'under_consideration', 'reviewed', 'accepted'];
const LABELS: Record<string, string> = {
  received: 'Received',
  under_consideration: 'Under Consideration',
  reviewed: 'Reviewed',
  accepted: 'Accepted',
};

interface SubmissionStatusStepperProps {
  status: string;
}

export default function SubmissionStatusStepper({ status }: SubmissionStatusStepperProps) {
  if (status === 'rejected') {
    return (
      <Stepper activeStep={-1}>
        {STEPS.map((s) => (
          <Step key={s} completed={false}>
            <StepLabel error={s === 'received'}>{LABELS[s]}</StepLabel>
          </Step>
        ))}
      </Stepper>
    );
  }

  const activeStep = STEPS.indexOf(status);

  return (
    <Stepper activeStep={activeStep}>
      {STEPS.map((s) => (
        <Step key={s}>
          <StepLabel>{LABELS[s]}</StepLabel>
        </Step>
      ))}
    </Stepper>
  );
}
