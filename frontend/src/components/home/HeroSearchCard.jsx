import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../ui/Input';
import Button from '../ui/Button';

export default function HeroSearchCard() {
  const navigate = useNavigate();
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [driverAge, setDriverAge] = useState('25');

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set('location', location);
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    navigate(`/listings?${params.toString()}`);
  };

  return (
    <div className="bg-white rounded-xl sm:rounded-2xl p-5 sm:p-6 shadow-xl border border-slate-200/80">
      <form onSubmit={handleSearch} className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-4">
          <div className="lg:col-span-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Pick-up location</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-500" aria-hidden>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                  />
                </svg>
              </span>
              <Input
                className="pl-10"
                placeholder="Enter city or airport"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                aria-label="Pick-up location"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:col-span-4 lg:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Pick-up</label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Return</label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Driver&apos;s age</label>
            <select
              value={driverAge}
              onChange={(e) => setDriverAge(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="21">21+</option>
              <option value="25">25+</option>
              <option value="30">30+</option>
            </select>
          </div>
          <div className="lg:col-span-2">
            <Button
              type="submit"
              size="lg"
              className="w-full bg-primary-500 hover:bg-primary-600 text-white shadow-lg shadow-primary-500/25 border-0"
            >
              Search
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
