import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { mediaUrl } from '../lib/mediaUrl';

const defaultImage = 'https://placehold.co/600x400/0f172a/64748b?text=Car';

export default function CarCard({ car }) {
  const image = car.images?.[0] ? mediaUrl(car.images[0]) : defaultImage;
  const price =
    typeof car.pricePerDay === 'number'
      ? car.pricePerDay
      : Number(car.pricePerDay ?? car.price ?? 0);

  return (
    <motion.div
      className="group h-full flex flex-col bg-white rounded-2xl overflow-hidden shadow-lg shadow-slate-200/60 hover:shadow-2xl hover:shadow-slate-300/50 border border-slate-200/80 hover:border-primary-200/80 transition-all duration-300"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -4 }}
    >
      <Link to={`/car/${car.id}`} className="block flex-1 flex flex-col min-h-0">
        <div className="aspect-[16/10] sm:aspect-[4/3] bg-slate-100 overflow-hidden relative">
          <img
            src={image}
            alt={car.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-x-4 bottom-4 flex justify-between items-end">
            {car.location && (
              <span className="px-3 py-1.5 rounded-xl bg-white/95 backdrop-blur-sm text-xs font-semibold text-slate-800 shadow-lg">
                {car.location}
              </span>
            )}
            {car.year && (
              <span className="px-3 py-1.5 rounded-xl bg-slate-900/90 text-white text-xs font-semibold">
                {car.year}
              </span>
            )}
          </div>
        </div>
      </Link>
      <div className="p-5 flex flex-col flex-1">
        <Link to={`/car/${car.id}`}>
          <h3 className="font-bold text-lg text-slate-900 group-hover:text-primary-600 transition-colors line-clamp-2 leading-snug">
            {car.title}
          </h3>
        </Link>
        {car.agency && (
          <p className="text-sm text-slate-500 mt-1 font-medium">{car.agency.name}</p>
        )}
        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <p className="text-xl font-bold text-slate-900">
            {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
              maximumFractionDigits: 0,
            }).format(price)}
            <span className="text-sm font-medium text-slate-500 ml-1">/ day</span>
          </p>
          <Link
            to={`/car/${car.id}`}
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-primary-600 text-white font-semibold text-sm hover:bg-primary-700 shadow-md hover:shadow-lg transition-all duration-200"
          >
            View details
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
