import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
  Alert,
  CircularProgress,
  Box,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

interface WhatsAppReportDialogProps {
  open: boolean;
  reportText: string;
  onClose: () => void;
  onCopy: (text: string) => Promise<void>;
}

const WhatsAppReportDialog = ({ open, reportText, onClose, onCopy }: WhatsAppReportDialogProps) => {
  const [editedText, setEditedText] = useState(reportText);
  const [copied, setCopied] = useState(false);
  const [copying, setCopying] = useState(false);

  const handleCopy = async () => {
    setCopying(true);
    try {
      await onCopy(editedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (error) {
      console.error('Erro ao copiar:', error);
    } finally {
      setCopying(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>📱 Relatório para WhatsApp</DialogTitle>
      <DialogContent sx={{ py: 2 }}>
        <Stack spacing={2}>
          {copied && (
            <Alert icon={<CheckCircleIcon fontSize="inherit" />} severity="success" sx={{ mb: 2 }}>
              ✅ Relatório copiado com sucesso para a área de transferência!
            </Alert>
          )}
          <TextField
            multiline
            minRows={12}
            maxRows={16}
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            fullWidth
            variant="outlined"
            label="Editar relatório"
            placeholder="Relatório será exibido aqui..."
            sx={{
              '& .MuiOutlinedInput-root': {
                fontFamily: 'monospace',
                fontSize: '0.85rem',
              },
            }}
          />
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'space-between', alignItems: 'center' }}>
            <Button variant="outlined" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              variant="contained"
              color="success"
              onClick={handleCopy}
              disabled={copying || !editedText.trim()}
              sx={{ minWidth: '150px' }}
            >
              {copying ? <CircularProgress size={24} /> : '📋 Copiar para WhatsApp'}
            </Button>
          </Box>
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

export default WhatsAppReportDialog;
