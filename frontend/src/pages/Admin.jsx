import { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { admin as adminApi } from '../lib/api';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';

const navLink =
  'pb-3 px-1 text-sm font-semibold border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors';
const navLinkActive = 'border-primary-600 text-primary-600';

function AdminAgencies() {
  const [agencies, setAgencies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.listAgencies().then((r) => setAgencies(r.data)).catch(() => setAgencies([])).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-xl font-bold text-slate-900">Agencies</h2>
        <Link to="/admin/agencies/new">
          <Button size="lg">Create agency</Button>
        </Link>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-6 py-4 font-semibold text-slate-700">Name</th>
                <th className="text-left px-6 py-4 font-semibold text-slate-700">Cars</th>
                <th className="text-left px-6 py-4 font-semibold text-slate-700">Users</th>
                <th className="text-left px-6 py-4 font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {agencies.map((a) => (
                <tr key={a.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <Link to={`/admin/agencies/${a.id}`} className="font-semibold text-primary-600 hover:text-primary-700">
                      {a.name}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{a._count?.cars ?? 0}</td>
                  <td className="px-6 py-4 text-slate-600">{a._count?.users ?? 0}</td>
                  <td className="px-6 py-4">
                    <Link to={`/admin/agencies/${a.id}`} className="text-primary-600 font-medium hover:underline">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {agencies.length === 0 && (
          <div className="p-12 text-center text-slate-500">
            No agencies yet. Create your first agency.
          </div>
        )}
      </div>
    </div>
  );
}

function AdminCreateAgency() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    adminEmail: '',
    adminName: '',
    adminPassword: '',
  });
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await adminApi.createAgency(form);
      setSuccess({
        credentials: data.credentials,
        agencyId: data.agency?.id,
      });
      setForm({ name: '', adminEmail: '', adminName: '', adminPassword: '' });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create agency.');
    } finally {
      setLoading(false);
    }
  };

  const copyCredentials = () => {
    if (success?.credentials) {
      navigator.clipboard.writeText(
        `Email: ${success.credentials.email}\nPassword: ${success.credentials.password}`
      );
      alert('Credentials copied to clipboard.');
    }
  };

  if (success) {
    return (
      <motion.div
        className="max-w-xl"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8">
          <h2 className="text-xl font-bold text-emerald-900 mb-2">Agency created</h2>
          <p className="text-emerald-800 text-sm mb-6">
            Save these credentials. They cannot be retrieved later.
          </p>
          <div className="bg-white rounded-xl border border-emerald-200 p-5 mb-6 font-mono text-sm">
            <p className="text-slate-800">Email: {success.credentials.email}</p>
            <p className="text-slate-800 mt-2">Password: {success.credentials.password}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={copyCredentials} variant="outline" size="lg">
              Copy credentials
            </Button>
            <Button
              onClick={() => {
                setSuccess(null);
              }}
              variant="outline"
              size="lg"
            >
              Create another agency
            </Button>
            <Button onClick={() => navigate('/admin')} size="lg">
              Go to agencies list
            </Button>
            {success.agencyId && (
              <Button
                onClick={() => navigate(`/admin/agencies/${success.agencyId}`)}
                variant="outline"
                size="lg"
              >
                View agency details
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="max-w-lg"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <h2 className="text-xl font-bold text-slate-900 mb-6">Create agency</h2>
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200">
              <p className="text-red-700 text-sm font-medium">{error}</p>
            </div>
          )}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Agency name *</label>
            <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Admin email *</label>
            <Input type="email" value={form.adminEmail} onChange={(e) => setForm((f) => ({ ...f, adminEmail: e.target.value }))} required />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Admin name *</label>
            <Input value={form.adminName} onChange={(e) => setForm((f) => ({ ...f, adminName: e.target.value }))} required />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Admin password *</label>
            <Input type="password" value={form.adminPassword} onChange={(e) => setForm((f) => ({ ...f, adminPassword: e.target.value }))} required />
          </div>
          <Button type="submit" disabled={loading} className="w-full" size="lg">
            {loading ? 'Creating...' : 'Create agency & admin'}
          </Button>
        </form>
      </div>
    </motion.div>
  );
}

function AdminAgencyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [agency, setAgency] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    adminApi.getAgency(id).then((r) => setAgency(r.data)).catch(() => setAgency(null)).finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this agency? This action cannot be undone.')) return;
    try {
      await adminApi.deleteAgency(id);
      navigate('/admin');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete.');
    }
  };

  if (loading) return <Skeleton className="h-64 w-full rounded-2xl" />;
  if (!agency) return <p className="text-slate-600 font-medium">Agency not found.</p>;

  return (
    <motion.div className="space-y-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{agency.name}</h2>
          {agency.description && <p className="text-slate-600 text-sm mt-1">{agency.description}</p>}
        </div>
        <Button variant="outline" onClick={handleDelete} className="text-red-600 border-red-200 hover:bg-red-50 shrink-0">
          Delete agency
        </Button>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg p-6">
        <h3 className="font-bold text-slate-900 mb-4">Agency users</h3>
        <div className="space-y-3">
          {agency.users?.map((u) => (
            <div key={u.id} className="flex justify-between items-center py-3 border-b border-slate-100 last:border-0">
              <span className="text-slate-800 font-medium">{u.name} ({u.email})</span>
              <Badge variant="primary">{u.role}</Badge>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.listUsers().then((r) => setUsers(r.data)).catch(() => setUsers([])).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (userId) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await adminApi.deleteUser(userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete.');
    }
  };

  if (loading) return <Skeleton className="h-64 w-full rounded-2xl" />;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">All users</h2>
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-6 py-4 font-semibold text-slate-700">Name</th>
                <th className="text-left px-6 py-4 font-semibold text-slate-700">Email</th>
                <th className="text-left px-6 py-4 font-semibold text-slate-700">Role</th>
                <th className="text-left px-6 py-4 font-semibold text-slate-700">Agency</th>
                <th className="text-left px-6 py-4 font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="px-6 py-4 font-medium text-slate-800">{u.name}</td>
                  <td className="px-6 py-4 text-slate-600">{u.email}</td>
                  <td className="px-6 py-4"><Badge variant="primary">{u.role}</Badge></td>
                  <td className="px-6 py-4 text-slate-600">{u.agency?.name || '—'}</td>
                  <td className="px-6 py-4">
                    <button type="button" onClick={() => handleDelete(u.id)} className="text-red-600 font-medium hover:underline text-sm">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AdminStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.stats().then((r) => setStats(r.data)).catch(() => setStats(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton className="h-32 w-full rounded-2xl" />;
  if (!stats) return <p className="text-slate-600 font-medium">Failed to load stats.</p>;

  const cards = [
    { value: stats.agencies, label: 'Agencies' },
    { value: stats.users, label: 'Users' },
    { value: stats.cars, label: 'Cars' },
    { value: stats.bookings, label: 'Bookings' },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Platform stats</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((c) => (
          <motion.div
            key={c.label}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-lg p-6"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-3xl font-bold text-primary-600">{c.value}</p>
            <p className="text-sm font-medium text-slate-500 mt-1">{c.label}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function AdminPartnerApplications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.listPartnerApplications().then((r) => setApps(r.data)).catch(() => setApps([])).finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton className="h-64 w-full rounded-2xl" />;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Partner applications</h2>
      {apps.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-12 text-center text-slate-500">
          No applications yet.
        </div>
      ) : (
        <div className="space-y-4">
          {apps.map((app) => (
            <motion.div
              key={app.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-lg p-6"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex flex-wrap justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-900">{app.agencyName}</h3>
                  <p className="text-sm text-slate-600">{app.contactName} · {app.email}</p>
                  <p className="text-sm text-slate-500 mt-1">{app.city} {app.phone && `· ${app.phone}`}</p>
                  {app.website && <p className="text-sm text-primary-600 mt-1">{app.website}</p>}
                  {app.fleetSize && <p className="text-sm text-slate-500">Fleet: {app.fleetSize}</p>}
                  {app.message && <p className="text-sm text-slate-600 mt-2 border-t border-slate-100 pt-2">{app.message}</p>}
                </div>
                <p className="text-xs text-slate-400">{new Date(app.createdAt).toLocaleDateString()}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Admin() {
  const { pathname } = useLocation();

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-10 sm:py-14">
        <motion.div className="mb-10" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary-600 mb-2">Super Admin</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">Admin dashboard</h1>
          <p className="text-slate-600 mt-2">Manage agencies, users, and platform stats.</p>
        </motion.div>

        <nav className="flex flex-wrap gap-6 mb-10 border-b border-slate-200 pb-2">
          <Link to="/admin" className={pathname === '/admin' || pathname === '/admin/' ? `${navLink} ${navLinkActive}` : navLink}>
            Agencies
          </Link>
          <Link to="/admin/users" className={pathname.startsWith('/admin/users') ? `${navLink} ${navLinkActive}` : navLink}>
            Users
          </Link>
          <Link to="/admin/stats" className={pathname.startsWith('/admin/stats') ? `${navLink} ${navLinkActive}` : navLink}>
            Stats
          </Link>
          <Link to="/admin/partner-applications" className={pathname.startsWith('/admin/partner-applications') ? `${navLink} ${navLinkActive}` : navLink}>
            Partner applications
          </Link>
        </nav>

        <Routes>
          <Route path="agencies/new" element={<AdminCreateAgency />} />
          <Route path="agencies/:id" element={<AdminAgencyDetail />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="stats" element={<AdminStats />} />
          <Route path="partner-applications" element={<AdminPartnerApplications />} />
          <Route index element={<AdminAgencies />} />
        </Routes>
      </div>
    </div>
  );
}
