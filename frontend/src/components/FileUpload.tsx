import { Button, Typography, Box } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

interface FileUploadProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
  accept?: string;
  label?: string;
}

export default function FileUpload({
  file,
  onFileChange,
  accept = '.pdf,.doc,.docx,.txt,.rtf',
  label = 'Upload Document',
}: FileUploadProps) {
  return (
    <Box>
      <Button
        component="label"
        variant="outlined"
        startIcon={<CloudUploadIcon />}
      >
        {label}
        <input
          type="file"
          hidden
          accept={accept}
          onChange={(e) => onFileChange(e.target.files?.[0] || null)}
        />
      </Button>
      {file && (
        <Typography variant="body2" sx={{ mt: 1 }}>
          {file.name} ({(file.size / 1024).toFixed(1)} KB)
        </Typography>
      )}
    </Box>
  );
}
