import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Listings from './pages/Listings';
import CarDetail from './pages/CarDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import Agency from './pages/Agency';
import PartnerApplication from './pages/PartnerApplication';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

function SuperAdminRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (!user || user.role !== 'SUPER_ADMIN') return <Navigate to="/" replace />;
  return children;
}

function AgencyAdminRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (!user || user.role !== 'AGENCY_ADMIN') return <Navigate to="/" replace />;
  return children;
}

function CustomerRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (!user || user.role !== 'CUSTOMER') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/listings" element={<Listings />} />
        <Route path="/car/:id" element={<CarDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/partner-application" element={<PartnerApplication />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <CustomerRoute>
                <Dashboard />
              </CustomerRoute>
            </PrivateRoute>
          }
        />
        <Route
          path="/admin/*"
          element={
            <PrivateRoute>
              <SuperAdminRoute>
                <Admin />
              </SuperAdminRoute>
            </PrivateRoute>
          }
        />
        <Route
          path="/agency/*"
          element={
            <PrivateRoute>
              <AgencyAdminRoute>
                <Agency />
              </AgencyAdminRoute>
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
