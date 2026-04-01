import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { cars as carsApi, bookings as bookingsApi } from '../lib/api';
import { mediaUrl } from '../lib/mediaUrl';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const defaultImage = 'https://placehold.co/800x500/1e293b/94a3b8?text=Car';

export default function CarDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    carsApi
      .get(id)
      .then((r) => setCar(r.data))
      .catch(() => setCar(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'CUSTOMER') {
      setError('Only customers can create bookings.');
      return;
    }
    setError('');
    setBookingLoading(true);
    try {
      await bookingsApi.create({ carId: id, startDate, endDate });
      navigate('/dashboard?booked=1');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create booking.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-slate-200 rounded-lg w-2/3" />
          <div className="aspect-[21/10] bg-slate-200 rounded-2xl" />
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-video bg-slate-200 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-24 text-center">
        <p className="text-slate-600 text-lg font-medium">Car not found.</p>
        <Link to="/listings" className="inline-block mt-4">
          <Button>Browse cars</Button>
        </Link>
      </div>
    );
  }

  const images = car.images?.length ? car.images.map((u) => mediaUrl(u)) : [defaultImage];
  const price = Number(car.pricePerDay ?? 0);
  const days =
    startDate && endDate
      ? Math.ceil((new Date(endDate) - new Date(startDate)) / (24 * 60 * 60 * 1000))
      : 0;
  const total = days > 0 ? price * days : 0;

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-10 sm:py-14">
        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-lg shadow-slate-200/40"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              <div className="aspect-[21/10] sm:aspect-[4/3] bg-slate-100">
                <img
                  src={images[activeImage]}
                  alt={car.title}
                  className="w-full h-full object-cover"
                />
              </div>
              {images.length > 1 && (
                <div className="flex gap-2 p-4 overflow-x-auto border-t border-slate-100">
                  {images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveImage(i)}
                      className={`flex-shrink-0 w-24 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                        i === activeImage
                          ? 'border-primary-500 ring-2 ring-primary-200'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            <motion.div
              className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-lg shadow-slate-200/40"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.05 }}
            >
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-4">
                {car.title}
              </h1>
              {car.agency && (
                <div className="flex items-center gap-3 mb-6 p-4 rounded-xl bg-slate-50 border border-slate-100">
                  {car.agency.logo ? (
                    <img
                      src={mediaUrl(car.agency.logo)}
                      alt=""
                      className="w-12 h-12 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-lg">
                      {car.agency.name?.[0]}
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-slate-900">{car.agency.name}</p>
                    <p className="text-sm text-slate-500">Verified agency</p>
                  </div>
                </div>
              )}
              <dl className="grid grid-cols-2 gap-4">
                <div className="py-3 border-b border-slate-100">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Brand</dt>
                  <dd className="font-medium text-slate-900 mt-0.5">{car.brand}</dd>
                </div>
                <div className="py-3 border-b border-slate-100">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Model</dt>
                  <dd className="font-medium text-slate-900 mt-0.5">{car.model}</dd>
                </div>
                <div className="py-3 border-b border-slate-100">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Year</dt>
                  <dd className="font-medium text-slate-900 mt-0.5">{car.year}</dd>
                </div>
                <div className="py-3 border-b border-slate-100">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Location</dt>
                  <dd className="font-medium text-slate-900 mt-0.5">{car.location}</dd>
                </div>
              </dl>
              {car.description && (
                <div className="mt-6 pt-6 border-t border-slate-200">
                  <h3 className="font-bold text-slate-900 mb-2">Description</h3>
                  <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
                    {car.description}
                  </p>
                </div>
              )}
            </motion.div>
          </div>

          <div className="lg:col-span-1">
            <motion.div
              className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xl shadow-slate-200/50 sticky top-24"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 }}
            >
              <p className="text-3xl font-bold text-slate-900">
                {new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD',
                  maximumFractionDigits: 0,
                }).format(price)}
                <span className="text-base font-medium text-slate-500 ml-1">/ day</span>
              </p>
              <form onSubmit={handleBook} className="space-y-4 mt-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Start date</label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">End date</label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                  />
                </div>
                {days > 0 && (
                  <div className="border-t border-slate-200 pt-4 space-y-2 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>{price} × {days} days</span>
                      <span>
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(total)}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold text-base text-slate-900 pt-2">
                      <span>Total</span>
                      <span>
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(total)}
                      </span>
                    </div>
                  </div>
                )}
                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200">
                    <p className="text-red-700 text-sm font-medium">{error}</p>
                  </div>
                )}
                {user ? (
                  user.role === 'CUSTOMER' ? (
                    <Button
                      type="submit"
                      disabled={bookingLoading || days <= 0}
                      className="w-full"
                      size="lg"
                    >
                      {bookingLoading ? 'Booking...' : 'Book now'}
                    </Button>
                  ) : (
                    <p className="text-sm text-slate-500 text-center py-2">
                      Only customers can book. Log in as a customer.
                    </p>
                  )
                ) : (
                  <Button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="w-full"
                    size="lg"
                  >
                    Log in to book
                  </Button>
                )}
              </form>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
