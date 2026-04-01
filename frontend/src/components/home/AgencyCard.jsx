import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { mediaUrl } from '../../lib/mediaUrl';

export default function AgencyCard({ agency }) {
  return (
    <motion.div
      className="h-full rounded-2xl p-6 sm:p-7 bg-white border border-slate-200/80 shadow-md shadow-slate-200/40 hover:shadow-xl hover:shadow-slate-300/50 hover:border-primary-100 transition-all duration-300 flex flex-col"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -6 }}
    >
      <div className="flex items-start gap-5 mb-5">
        {agency.logo ? (
          <img
            src={mediaUrl(agency.logo)}
            alt={agency.name}
            className="w-20 h-20 rounded-2xl object-cover ring-2 ring-slate-100 flex-shrink-0"
          />
        ) : (
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-100 to-primary-50 flex items-center justify-center text-primary-600 font-bold text-2xl flex-shrink-0 ring-2 ring-primary-50">
            {agency.name?.[0] || 'A'}
          </div>
        )}
        <div className="min-w-0 flex-1 pt-0.5">
          <h3 className="font-bold text-slate-900 text-lg leading-tight">{agency.name}</h3>
          <p className="text-primary-600 font-semibold text-sm mt-1">{agency.carsCount} cars</p>
        </div>
      </div>
      {agency.city && (
        <p className="text-slate-600 text-sm mb-5 flex-1 flex items-center gap-2">
          <span className="text-slate-400" aria-hidden>📍</span>
          {agency.city}
        </p>
      )}
      <Link
        to="/listings"
        className="mt-auto inline-flex items-center justify-center w-full px-5 py-3 rounded-xl border-2 border-primary-600 text-primary-600 font-semibold text-sm hover:bg-primary-600 hover:text-white transition-all duration-200"
      >
        View cars
      </Link>
    </motion.div>
  );
}
