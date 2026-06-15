import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import KiroKeys from './pages/KiroKeys';
import ClientKeys from './pages/ClientKeys';
import Clients from './pages/Clients';
import Logs from './pages/Logs';
import ClientLogin from './pages/ClientLogin';
import ClientDashboard from './pages/ClientDashboard';
import Layout from './components/Layout';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function ClientPrivateRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('clientToken');
  if (!token) return <Navigate to="/client/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/client/login" element={<ClientLogin />} />
      <Route
        path="/client/dashboard"
        element={
          <ClientPrivateRoute>
            <ClientDashboard />
          </ClientPrivateRoute>
        }
      />
      <Route
        path="/*"
        element={
          <PrivateRoute>
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/kiro-keys" element={<KiroKeys />} />
                <Route path="/client-keys" element={<ClientKeys />} />
                <Route path="/clients" element={<Clients />} />
                <Route path="/logs" element={<Logs />} />
              </Routes>
            </Layout>
          </PrivateRoute>
        }
      />
    </Routes>
  );
}
