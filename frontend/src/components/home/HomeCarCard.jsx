import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { mediaUrl } from '../../lib/mediaUrl';

const defaultImage = 'https://placehold.co/600x400/0f172a/64748b?text=Car';

export default function HomeCarCard({ car }) {
  const image = car.images?.[0] ? mediaUrl(car.images[0]) : defaultImage;
  const price =
    typeof car.pricePerDay === 'number'
      ? car.pricePerDay
      : Number(car.pricePerDay ?? car.price);

  return (
    <motion.article
      className="group h-full flex flex-col bg-white rounded-2xl overflow-hidden shadow-lg shadow-slate-200/60 hover:shadow-2xl hover:shadow-slate-300/50 border border-slate-200/80 hover:border-primary-200/80 transition-all duration-300"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -6 }}
    >
      <Link to={`/car/${car.id}`} className="block flex-1 flex flex-col min-h-0">
        <div className="aspect-[16/10] sm:aspect-[4/3] bg-slate-100 overflow-hidden relative">
          <img
            src={image}
            alt={car.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute inset-x-5 bottom-5 flex justify-between items-end">
            {car.location && (
              <span className="px-3 py-2 rounded-xl bg-white/95 backdrop-blur-sm text-sm font-semibold text-slate-800 shadow-lg">
                {car.location}
              </span>
            )}
            {car.year && (
              <span className="px-3 py-2 rounded-xl bg-slate-900/90 text-white text-sm font-semibold">
                {car.year}
              </span>
            )}
          </div>
          <div className="absolute top-4 left-4">
            <span className="px-3 py-1.5 rounded-lg bg-primary-500 text-white text-xs font-semibold uppercase tracking-wide">
              Featured
            </span>
          </div>
        </div>
      </Link>
      <div className="p-6 flex flex-col flex-1">
        <Link to={`/car/${car.id}`}>
          <h3 className="font-bold text-xl text-slate-900 group-hover:text-primary-600 transition-colors line-clamp-2 leading-snug">
            {car.title}
          </h3>
        </Link>
        {car.agency && (
          <p className="text-sm text-slate-500 mt-1.5 font-medium">{car.agency.name}</p>
        )}
        <div className="flex items-center gap-2 mt-4">
          <span className="inline-flex items-center gap-1 text-amber-600 font-medium text-sm">
            <span aria-hidden>★</span> 4.8
          </span>
          <span className="text-slate-300">·</span>
          <span className="text-slate-500 text-sm">Premium</span>
        </div>
        <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between gap-4">
          <div>
            <p className="text-2xl font-bold text-slate-900">
              {new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumFractionDigits: 0,
              }).format(price)}
              <span className="text-base font-medium text-slate-500 ml-1">/ day</span>
            </p>
          </div>
          <Link
            to={`/car/${car.id}`}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-primary-600 text-white font-semibold text-sm hover:bg-primary-700 shadow-md hover:shadow-lg transition-all duration-200"
          >
            Book now
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
