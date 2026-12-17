export function Badge({ value }: { value: string }) {
  const upper = value.toUpperCase();
  let tone = 'bg-slate-100 text-slate-700 ring-slate-200';
  if (['ACTIVE', 'AVAILABLE', 'COMPLETED', 'DISPENSED', 'CERTIFIED', 'REGISTERED', 'GRANTED', 'OK'].includes(upper)) {
    tone = 'bg-emerald-50 text-emerald-700 ring-emerald-200';
  } else if (['ADMITTED', 'OCCUPIED', 'IN_PROGRESS', 'ACCEPTED'].includes(upper)) {
    tone = 'bg-sky-50 text-sky-700 ring-sky-200';
  } else if (['PENDING', 'RESERVED', 'PARTIALLY_DISPENSED', 'ON_LEAVE', 'DRAFT', 'URGENT'].includes(upper)) {
    tone = 'bg-amber-50 text-amber-700 ring-amber-200';
  } else if (['DECEASED', 'SUSPENDED', 'REVOKED', 'EXPIRED', 'CANCELLED', 'REJECTED', 'EMERGENCY', 'BREAK_GLASS', 'OFFLINE'].includes(upper)) {
    tone = 'bg-rose-50 text-rose-700 ring-rose-200';
  }

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${tone}`}>
      {value}
    </span>
  );
}
