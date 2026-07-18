export const formatDate = (value: string) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('pt-BR');
};

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'CONFORME':
      return '#2e7d32';
    case 'NÃO CONFORME':
      return '#d32f2f';
    default:
      return '#1976d2';
  }
};
