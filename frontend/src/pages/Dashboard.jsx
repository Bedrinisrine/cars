import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { bookings as bookingsApi } from '../lib/api';
import { mediaUrl } from '../lib/mediaUrl';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import Button from '../components/ui/Button';

const defaultImage = 'https://placehold.co/400x260/0f172a/64748b?text=Car';

function BookingCard({ b }) {
  const statusVariant =
    b.status === 'CONFIRMED' ? 'success' : b.status === 'CANCELLED' ? 'danger' : 'warning';
  const img = b.car?.images?.[0] ? mediaUrl(b.car.images[0]) : defaultImage;

  return (
    <motion.div
      className="bg-white rounded-2xl border border-slate-200/80 shadow-lg shadow-slate-200/40 overflow-hidden flex flex-col sm:flex-row"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -2 }}
    >
      <Link
        to={`/car/${b.car?.id}`}
        className="flex-shrink-0 w-full sm:w-44 h-40 sm:h-auto sm:min-h-[140px] bg-slate-100"
      >
        <img src={img} alt={b.car?.title} className="w-full h-full object-cover" />
      </Link>
      <div className="p-5 flex-1 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1 min-w-0">
          <Link to={`/car/${b.car?.id}`}>
            <h3 className="font-bold text-slate-900 hover:text-primary-600 transition-colors">
              {b.car?.title}
            </h3>
          </Link>
          <p className="text-sm text-slate-500 mt-0.5">{b.car?.agency?.name}</p>
          <p className="text-sm text-slate-600 mt-2">
            {new Date(b.startDate).toLocaleDateString()} – {new Date(b.endDate).toLocaleDateString()}
          </p>
          <p className="text-lg font-bold text-slate-900 mt-2">
            {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(b.totalPrice)}
          </p>
        </div>
        <div className="flex items-center sm:flex-shrink-0">
          <Badge variant={statusVariant}>{b.status}</Badge>
        </div>
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const [searchParams] = useSearchParams();
  const booked = searchParams.get('booked') === '1';
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingsApi
      .my()
      .then((r) => setBookings(r.data))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 py-10 sm:py-14">
          <div className="mb-10">
            <Skeleton className="h-9 w-64 mb-2" />
            <Skeleton className="h-5 w-96" />
          </div>
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-36 w-full rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-10 sm:py-14">
        <motion.div
          className="mb-10"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary-600 mb-2">
            Customer
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            My bookings
          </h1>
          <p className="text-slate-600 mt-2">
            View and manage your car rental bookings.
          </p>
        </motion.div>

        {booked && (
          <motion.div
            className="mb-8 p-4 rounded-2xl bg-emerald-50 border border-emerald-200"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-emerald-800 font-semibold">Booking confirmed.</p>
            <p className="text-emerald-700 text-sm mt-0.5">
              Your booking is pending confirmation from the agency.
            </p>
          </motion.div>
        )}

        {bookings.length === 0 ? (
          <motion.div
            className="bg-white rounded-2xl border border-slate-200 shadow-lg p-16 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p className="text-slate-600 text-lg font-medium">No bookings yet.</p>
            <p className="text-slate-500 text-sm mt-2">
              Browse our fleet and book your first car.
            </p>
            <Link to="/listings" className="inline-block mt-8">
              <Button size="lg">Browse cars</Button>
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {bookings.map((b) => (
              <BookingCard key={b.id} b={b} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
