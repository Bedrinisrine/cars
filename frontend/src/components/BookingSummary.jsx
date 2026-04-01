import Button from './ui/Button';
import Badge from './ui/Badge';

export default function BookingSummary({
  pricePerDay,
  days,
  serviceFee,
  total,
  loading,
  onBook,
  error,
}) {
  const nightly = typeof pricePerDay === 'number'
    ? pricePerDay
    : Number(pricePerDay ?? 0);

  return (
    <div className="space-y-4">
      <div>
        <p className="text-2xl font-bold text-slate-900">
          {new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0,
          }).format(nightly)}{' '}
          <span className="text-sm font-medium text-slate-500">/ day</span>
        </p>
        {days > 0 && (
          <p className="mt-1 text-xs text-slate-500">
            {days} day{days > 1 ? 's' : ''} selected
          </p>
        )}
      </div>

      {days > 0 && (
        <div className="space-y-2 text-sm text-slate-700">
          <div className="flex justify-between">
            <span>
              {new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumFractionDigits: 0,
              }).format(nightly)}{' '}
              × {days} day{days > 1 ? 's' : ''}
            </span>
            <span className="font-medium">
              {new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumFractionDigits: 0,
              }).format(nightly * days)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Service fee</span>
            <span className="font-medium">
              {new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumFractionDigits: 0,
              }).format(serviceFee)}
            </span>
          </div>
          <div className="border-t border-slate-200 pt-2 flex justify-between text-base font-semibold">
            <span>Total</span>
            <span>
              {new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumFractionDigits: 0,
              }).format(total)}
            </span>
          </div>
        </div>
      )}

      {error && (
        <Badge variant="danger" className="block text-center">
          {error}
        </Badge>
      )}

      <Button
        type="button"
        onClick={onBook}
        disabled={loading || days <= 0}
        className="w-full"
      >
        {loading ? 'Booking...' : 'Book now'}
      </Button>

      <p className="text-[11px] text-slate-400">
        You won&apos;t be charged yet. The host must confirm your request before it
        is finalized.
      </p>
    </div>
  );
}

