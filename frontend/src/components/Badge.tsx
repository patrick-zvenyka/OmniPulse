export function Badge({ value }: { value: string }) {
  const upper = value.toUpperCase();
  let cls = 'badge';
  if (['ACTIVE', 'AVAILABLE', 'COMPLETED', 'DISPENSED', 'CERTIFIED', 'REGISTERED', 'GRANTED', 'OK'].includes(upper)) {
    cls += ' badge-success';
  } else if (['ADMITTED', 'OCCUPIED', 'IN_PROGRESS', 'ACCEPTED'].includes(upper)) {
    cls += ' badge-info';
  } else if (['PENDING', 'RESERVED', 'PARTIALLY_DISPENSED', 'ON_LEAVE', 'DRAFT', 'URGENT'].includes(upper)) {
    cls += ' badge-warning';
  } else if (['DECEASED', 'SUSPENDED', 'REVOKED', 'EXPIRED', 'CANCELLED', 'REJECTED', 'EMERGENCY', 'BREAK_GLASS'].includes(upper)) {
    cls += ' badge-danger';
  }
  return <span className={cls}>{value}</span>;
}

