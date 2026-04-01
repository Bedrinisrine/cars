/**
 * Stat blocks for the hero — dark (on charcoal) or light (on pale hero overlay).
 */
const StatIcon = ({ type, variant }) => {
  const className =
    variant === 'light' ? 'w-6 h-6 text-primary-500' : 'w-6 h-6 text-primary-400';
  if (type === 'cars')
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.869 17.869 0 00-3.228-9.674 5.114 5.114 0 00-6.194 0 17.867 17.867 0 00-3.228 9.674c-.04.62.469 1.124 1.09 1.124h1.125m3 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0H9.75"
        />
      </svg>
    );
  if (type === 'agencies')
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z"
        />
      </svg>
    );
  if (type === 'cities')
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
        />
      </svg>
    );
  return null;
};

export default function StatsBar({ stats, variant = 'dark' }) {
  if (!stats) return null;

  const items = [
    { value: stats.cars ?? 0, label: 'Cars', key: 'cars', suffix: '+' },
    { value: stats.agencies ?? 0, label: 'Agencies', key: 'agencies', suffix: '+' },
    { value: stats.cities ?? 0, label: 'Cities', key: 'cities', suffix: '+' },
  ];

  const isLight = variant === 'light';

  return (
    <div
      className={
        isLight
          ? 'mt-8 pt-6 border-t border-slate-200/90'
          : 'mt-10 pt-8 border-t border-white/15'
      }
    >
      <div className="flex flex-wrap justify-center sm:justify-start gap-8 sm:gap-12">
        {items.map((item, i) => (
          <div key={item.key} className="flex items-center gap-4 min-w-0">
            {i > 0 && (
              <div
                className={`hidden sm:block w-px h-10 flex-shrink-0 ${isLight ? 'bg-slate-200' : 'bg-white/20'}`}
                aria-hidden
              />
            )}
            <div
              className={`flex items-center justify-center w-12 h-12 rounded-xl flex-shrink-0 ${
                isLight ? 'bg-primary-50 border border-primary-100' : 'bg-white/10 backdrop-blur-sm'
              }`}
            >
              <StatIcon type={item.key} variant={variant} />
            </div>
            <div>
              <p
                className={`text-2xl sm:text-3xl font-bold tabular-nums leading-tight ${
                  isLight ? 'text-charcoal' : 'text-white'
                }`}
              >
                {item.value}
                <span className={`font-semibold ${isLight ? 'text-primary-500' : 'text-primary-400'}`}>
                  {item.suffix}
                </span>
              </p>
              <p className={`text-sm font-medium ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                {item.label}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
