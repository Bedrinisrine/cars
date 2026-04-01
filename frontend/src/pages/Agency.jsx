import { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useParams, useLocation, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { agency as agencyApi } from '../lib/api';
import { mediaUrl } from '../lib/mediaUrl';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import CarCard from '../components/CarCard';
import Skeleton from '../components/ui/Skeleton';

const navLink =
  'pb-3 px-1 text-sm font-semibold border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors';
const navLinkActive = 'border-primary-600 text-primary-600';

// ——— Dashboard overview (default /agency) ———
function AgencyDashboard() {
  const [agency, setAgency] = useState(null);
  const [carsCount, setCarsCount] = useState(0);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      agencyApi.getMe().then((r) => r.data),
      agencyApi.listCars().then((r) => (Array.isArray(r.data) ? r.data : r.data?.cars || [])),
      agencyApi.listBookings().then((r) => (Array.isArray(r.data) ? r.data : r.data?.bookings || [])),
    ])
      .then(([me, cars, bookingsList]) => {
        setAgency(me?.agency || null);
        setCarsCount(Array.isArray(cars) ? cars.length : 0);
        setBookings(Array.isArray(bookingsList) ? bookingsList : []);
      })
      .catch((err) => setError(err?.response?.data?.error || 'Failed to load.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !agency) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-12 text-center">
        <p className="text-slate-600 font-medium">{error || 'Failed to load dashboard.'}</p>
      </div>
    );
  }

  const pendingCount = bookings.filter((b) => b.status === 'PENDING').length;

  return (
    <motion.div
      className="space-y-8"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div>
        <h2 className="text-xl font-bold text-slate-900">Welcome back</h2>
        <p className="text-slate-600 mt-1">{agency.name}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg p-6">
          <p className="text-3xl font-bold text-primary-600">{carsCount}</p>
          <p className="text-sm font-medium text-slate-500 mt-1">Total cars</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg p-6">
          <p className="text-3xl font-bold text-slate-900">{bookings.length}</p>
          <p className="text-sm font-medium text-slate-500 mt-1">Total bookings</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg p-6">
          <p className="text-3xl font-bold text-amber-600">{pendingCount}</p>
          <p className="text-sm font-medium text-slate-500 mt-1">Pending</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg p-6">
        <h3 className="font-bold text-slate-900 mb-4">Quick actions</h3>
        <div className="flex flex-wrap gap-4">
          <Link to="/agency/profile/edit">
            <Button variant="outline" size="lg">
              Edit profile
            </Button>
          </Link>
          <Link to="/agency/cars/new">
            <Button size="lg">Add car</Button>
          </Link>
          <Link to="/agency/bookings">
            <Button variant="outline" size="lg">
              View bookings
            </Button>
          </Link>
          <Link to="/agency/cars">
            <Button variant="outline" size="lg">
              My cars
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

// ——— Profile read-only view ———
function AgencyProfileView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const saved = searchParams.get('saved') === '1';

  useEffect(() => {
    agencyApi
      .getMe()
      .then((r) => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton className="h-64 w-full rounded-2xl" />;
  if (!data?.agency) return <p className="text-slate-600 font-medium">Failed to load profile.</p>;

  const a = data.agency;

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-xl font-bold text-slate-900">Agency profile</h2>
        <Link to="/agency/profile/edit">
          <Button size="lg">Edit profile</Button>
        </Link>
      </div>
      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-medium text-sm">
          Profile updated successfully.
        </div>
      )}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg p-6 sm:p-8 max-w-2xl">
        <dl className="space-y-4">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Name</dt>
            <dd className="font-medium text-slate-900 mt-1">{a.name || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Description</dt>
            <dd className="text-slate-600 mt-1 whitespace-pre-wrap">{a.description || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Phone</dt>
            <dd className="font-medium text-slate-900 mt-1">{a.phone || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Email</dt>
            <dd className="font-medium text-slate-900 mt-1">{a.email || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Address</dt>
            <dd className="text-slate-600 mt-1">{a.address || '—'}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Website</dt>
            <dd className="mt-1">
              {a.website ? (
                <a href={a.website.startsWith('http') ? a.website : `https://${a.website}`} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                  {a.website}
                </a>
              ) : (
                '—'
              )}
            </dd>
          </div>
        </dl>
      </div>
    </motion.div>
  );
}

// ——— Profile edit form ———
function AgencyProfileEdit() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    agencyApi
      .getMe()
      .then((r) => {
        setData(r.data);
        setForm(r.data?.agency || {});
      })
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await agencyApi.updateMe(form);
      navigate('/agency/profile?saved=1');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-96 w-full rounded-2xl" />;
  if (!data) return <p className="text-slate-600 font-medium">Failed to load.</p>;

  return (
    <motion.div
      className="space-y-6 max-w-xl"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <h2 className="text-xl font-bold text-slate-900">Edit agency profile</h2>
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg p-6 sm:p-8">
        <form onSubmit={handleSave} className="space-y-5">
          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200">
              <p className="text-red-700 text-sm font-medium">{error}</p>
            </div>
          )}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Name</label>
            <Input value={form.name || ''} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
            <textarea
              value={form.description || ''}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={3}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone</label>
            <Input value={form.phone || ''} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
            <Input type="email" value={form.email || ''} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Address</label>
            <Input value={form.address || ''} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Website</label>
            <Input value={form.website || ''} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} placeholder="https://" />
          </div>
          <div className="flex gap-3">
            <Button type="submit" disabled={saving} size="lg">
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Link to="/agency/profile">
              <Button type="button" variant="outline" size="lg">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </motion.div>
  );
}

// ——— Cars list ———
function AgencyCars() {
  const [searchParams] = useSearchParams();
  const created = searchParams.get('created') === '1';
  const updated = searchParams.get('updated') === '1';
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    agencyApi
      .listCars()
      .then((r) => {
        const data = r.data;
        setCars(Array.isArray(data) ? data : data?.cars || []);
      })
      .catch((err) => {
        setError(err?.response?.data?.error || 'Failed to load cars.');
        setCars([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this car? This cannot be undone.')) return;
    try {
      await agencyApi.deleteCar(id);
      setCars((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-80 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-12 text-center">
        <p className="text-slate-600 font-medium">{error}</p>
        <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-xl font-bold text-slate-900">My cars</h2>
        <Link to="/agency/cars/new">
          <Button size="lg">Add car</Button>
        </Link>
      </div>
      {(created || updated) && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-medium text-sm">
          {created ? 'Car added successfully.' : 'Car updated successfully.'}
        </div>
      )}
      {cars.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-16 text-center">
          <p className="text-slate-600 text-lg font-medium">No cars yet.</p>
          <p className="text-slate-500 text-sm mt-2">Add your first car to start receiving bookings.</p>
          <Link to="/agency/cars/new" className="inline-block mt-8">
            <Button size="lg">Add your first car</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {cars.map((car) => (
            <motion.div
              key={car.id}
              className="relative"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CarCard car={car} />
              <div className="absolute top-3 right-3 flex gap-2 z-10">
                <Link
                  to={`/car/${car.id}`}
                  className="bg-white/95 backdrop-blur-sm text-slate-700 px-3 py-2 rounded-xl text-sm font-semibold shadow-lg hover:bg-white"
                >
                  View
                </Link>
                <Link
                  to={`/agency/cars/${car.id}/edit`}
                  className="bg-white/95 backdrop-blur-sm text-slate-700 px-3 py-2 rounded-xl text-sm font-semibold shadow-lg hover:bg-white"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(car.id)}
                  className="bg-red-500/95 text-white px-3 py-2 rounded-xl text-sm font-semibold shadow-lg hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// ——— Car detail (view one car) ———
function AgencyCarDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    agencyApi
      .getCar(id)
      .then((r) => setCar(r.data))
      .catch((err) => {
        setError(err?.response?.data?.error || 'Car not found.');
        setCar(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Skeleton className="h-96 w-full rounded-2xl" />;
  if (error || !car) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-12 text-center">
        <p className="text-slate-600 font-medium">{error || 'Car not found.'}</p>
        <Link to="/agency/cars" className="inline-block mt-4">
          <Button>Back to cars</Button>
        </Link>
      </div>
    );
  }

  const image = car.images?.[0] ? mediaUrl(car.images[0]) : null;

  return (
    <motion.div
      className="space-y-6 max-w-3xl"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-xl font-bold text-slate-900">{car.title}</h2>
        <div className="flex gap-2">
          <Link to={`/agency/cars/${car.id}/edit`}>
            <Button size="lg">Edit car</Button>
          </Link>
          <Link to="/agency/cars">
            <Button variant="outline" size="lg">
              Back to list
            </Button>
          </Link>
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg overflow-hidden">
        {image && (
          <div className="aspect-video bg-slate-100">
            <img src={image} alt={car.title} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="p-6">
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div><dt className="text-slate-500">Brand</dt><dd className="font-medium">{car.brand}</dd></div>
            <div><dt className="text-slate-500">Model</dt><dd className="font-medium">{car.model}</dd></div>
            <div><dt className="text-slate-500">Year</dt><dd className="font-medium">{car.year}</dd></div>
            <div><dt className="text-slate-500">Location</dt><dd className="font-medium">{car.location}</dd></div>
            <div><dt className="text-slate-500">Price/day</dt><dd className="font-medium">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(car.pricePerDay)}</dd></div>
          </dl>
          {car.description && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <dt className="text-slate-500 text-sm">Description</dt>
              <dd className="text-slate-700 mt-1 whitespace-pre-wrap">{car.description}</dd>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ——— Add / Edit car form ———
function AgencyAddCar() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [form, setForm] = useState({ title: '', brand: '', model: '', year: '', pricePerDay: '', location: '', description: '' });
  const [files, setFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadCar, setLoadCar] = useState(isEdit);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    agencyApi
      .getCar(id)
      .then((r) => {
        const c = r.data;
        setExistingImages(c.images || []);
        setForm({
          title: c.title || '',
          brand: c.brand || '',
          model: c.model || '',
          year: c.year ?? '',
          pricePerDay: c.pricePerDay ?? '',
          location: c.location || '',
          description: c.description || '',
        });
      })
      .catch(() => setError('Car not found.'))
      .finally(() => setLoadCar(false));
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const formData = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v != null && v !== '') formData.append(k, v);
    });
    files.forEach((f) => formData.append('images', f));
    if (isEdit && existingImages.length) {
      formData.append(
        'keepImages',
        JSON.stringify(
          existingImages.map((u) =>
            typeof u === 'string' && u.startsWith('http') ? u : (u || '').replace(/^.*[/\\]/, '')
          )
        )
      );
    }
    try {
      if (isEdit) {
        await agencyApi.updateCar(id, formData);
        navigate(`/agency/cars/${id}`);
      } else {
        const { data } = await agencyApi.createCar(formData);
        const newId = data?.id;
        if (newId) navigate(`/agency/cars/${newId}`);
        else navigate('/agency/cars?created=1');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save.');
    } finally {
      setLoading(false);
    }
  };

  if (loadCar) return <Skeleton className="h-96 w-full rounded-2xl" />;

  return (
    <motion.div
      className="max-w-xl"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <h2 className="text-xl font-bold text-slate-900 mb-6">{isEdit ? 'Edit car' : 'Add car'}</h2>
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200">
              <p className="text-red-700 text-sm font-medium">{error}</p>
            </div>
          )}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Title *</label>
            <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Brand *</label>
              <Input value={form.brand} onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))} required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Model *</label>
              <Input value={form.model} onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Year *</label>
              <Input type="number" value={form.year} onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))} required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Price/day *</label>
              <Input type="number" value={form.pricePerDay} onChange={(e) => setForm((f) => ({ ...f, pricePerDay: e.target.value }))} required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Location *</label>
            <Input value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} required />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={3}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">{isEdit ? 'Add more images' : 'Images'}</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
              className="w-full text-sm rounded-xl border border-slate-300 px-4 py-2.5"
            />
          </div>
          <div className="flex gap-3">
            <Button type="submit" disabled={loading} size="lg">
              {loading ? 'Saving...' : isEdit ? 'Update car' : 'Add car'}
            </Button>
            <Link to={isEdit ? `/agency/cars/${id}` : '/agency/cars'}>
              <Button type="button" variant="outline" size="lg">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </motion.div>
  );
}

const bookingThumbPlaceholder = 'https://placehold.co/400x260/0f172a/64748b?text=Car';

// ——— Bookings ———
function AgencyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    agencyApi
      .listBookings()
      .then((r) => setBookings(Array.isArray(r.data) ? r.data : r.data?.bookings || []))
      .catch(() => {
        setError('Failed to load bookings.');
        setBookings([]);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton className="h-64 w-full rounded-2xl" />;
  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-12 text-center">
        <p className="text-slate-600 font-medium">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Bookings for my cars</h2>
      {bookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-16 text-center text-slate-500">
          No bookings yet.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <motion.div
              key={b.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-lg p-5 flex flex-col sm:flex-row gap-4"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex-shrink-0 w-full sm:w-36 h-28 rounded-xl overflow-hidden bg-slate-100">
                <img
                  src={b.car?.images?.[0] ? mediaUrl(b.car.images[0]) : bookingThumbPlaceholder}
                  alt={b.car?.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-900">{b.car?.title}</h3>
                <p className="text-sm text-slate-500">{b.user?.name} ({b.user?.email})</p>
                <p className="text-sm text-slate-600 mt-1">
                  {new Date(b.startDate).toLocaleDateString()} – {new Date(b.endDate).toLocaleDateString()}
                </p>
                <p className="text-lg font-bold text-slate-900 mt-2">
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(b.totalPrice)}
                </p>
              </div>
              <div className="flex items-center sm:flex-shrink-0">
                <Badge variant={b.status === 'CONFIRMED' ? 'success' : b.status === 'CANCELLED' ? 'danger' : 'warning'}>
                  {b.status}
                </Badge>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Agency() {
  const { pathname } = useLocation();

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-10 sm:py-14">
        <motion.div
          className="mb-10"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary-600 mb-2">Agency</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">My agency</h1>
          <p className="text-slate-600 mt-2">Manage your profile, cars, and bookings.</p>
        </motion.div>

        <nav className="flex flex-wrap gap-6 mb-10 border-b border-slate-200 pb-2">
          <Link to="/agency" className={pathname === '/agency' || pathname === '/agency/' ? `${navLink} ${navLinkActive}` : navLink}>
            Overview
          </Link>
          <Link to="/agency/profile" className={pathname.startsWith('/agency/profile') ? `${navLink} ${navLinkActive}` : navLink}>
            Profile
          </Link>
          <Link to="/agency/cars" className={pathname.startsWith('/agency/cars') ? `${navLink} ${navLinkActive}` : navLink}>
            Cars
          </Link>
          <Link to="/agency/bookings" className={pathname.startsWith('/agency/bookings') ? `${navLink} ${navLinkActive}` : navLink}>
            Bookings
          </Link>
        </nav>

        <Routes>
          <Route index element={<AgencyDashboard />} />
          <Route path="profile" element={<AgencyProfileView />} />
          <Route path="profile/edit" element={<AgencyProfileEdit />} />
          <Route path="cars" element={<AgencyCars />} />
          <Route path="cars/new" element={<AgencyAddCar />} />
          <Route path="cars/:id/edit" element={<AgencyAddCar />} />
          <Route path="cars/:id" element={<AgencyCarDetail />} />
          <Route path="bookings" element={<AgencyBookings />} />
        </Routes>
      </div>
    </div>
  );
}
