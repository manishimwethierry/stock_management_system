export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(amount || 0);

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

export const formatDateTime = (date) =>
  new Date(date).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

export const getStockBadge = (quantity, minStockLevel) => {
  if (quantity < minStockLevel) return { label: 'Low', cls: 'badge-low' };
  if (quantity <= 100) return { label: 'Medium', cls: 'badge-medium' };
  return { label: 'Good', cls: 'badge-good' };
};
