import { Link } from 'react-router-dom';

/**
 * Rcars wordmark: R in brand red + "cars" (charcoal on light, white on dark nav).
 */
export default function Logo({ className = '', size = 'default', variant = 'light' }) {
  const textSize = size === 'large' ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl';
  const carsColor =
    variant === 'dark'
      ? 'text-white group-hover:text-white/90'
      : 'text-charcoal group-hover:text-neutral-800';

  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2 group ${className}`}
      aria-label="Rcars home"
    >
      <span className="flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10" aria-hidden>
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <path
            d="M8 32c4-8 12-14 22-14 6 0 10 2 12 4"
            stroke="#E31E24"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M10 18c3-6 10-10 18-10 8 0 14 4 16 10"
            stroke="#E31E24"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M14 22h20c2 0 4 1.5 4 3.5v2c0 2-2 3.5-4 3.5H14c-2 0-4-1.5-4-3.5v-2c0-2 2-3.5 4-3.5z"
            fill={variant === 'dark' ? '#ffffff' : '#1A1A1A'}
            opacity="0.85"
          />
        </svg>
      </span>
      <span className={`font-bold italic tracking-tight ${textSize}`}>
        <span className="text-primary-500 group-hover:text-primary-400 transition-colors">R</span>
        <span className={`${carsColor} transition-colors`}>cars</span>
      </span>
    </Link>
  );
}
