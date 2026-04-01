import { useState, useEffect } from 'react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';

export default function DateRangePicker({ value, onChange }) {
  const [range, setRange] = useState(value || { from: undefined, to: undefined });

  useEffect(() => {
    if (!onChange) return;
    if (range?.from && range?.to) {
      onChange({
        startDate: range.from.toISOString(),
        endDate: range.to.toISOString(),
      });
    } else {
      onChange({ startDate: null, endDate: null });
    }
  }, [range, onChange]);

  return (
    <DayPicker
      mode="range"
      selected={range}
      onSelect={setRange}
      numberOfMonths={1}
      disabled={{ before: new Date() }}
      captionLayout="buttons"
      styles={{
        caption: { color: '#020617' },
      }}
    />
  );
}

