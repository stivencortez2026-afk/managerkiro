import { useEffect, useState } from 'react';
import { Key, Activity, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';

interface ClientKeyInfo {
  id: string;
  label: string;
  keyPrefix: string;
  creditsLimit: number;
  creditsUsed: number;
  status: string;
  expiresAt: string | null;
}

interface UsageLog {
  id: string;
  model: string | null;
  statusCode: number;
  durationMs: number;
  createdAt: string;
}

export default function ClientDashboard() {
  const [keys, setKeys] = useState<ClientKeyInfo[]>([]);
  const [logs, setLogs] = useState<UsageLog[]>([]);
  const [clientName, setClientName] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const user = localStorage.getItem('clientUser');
    if (user) setClientName(JSON.parse(user).name);

    const clientApi = api.create({
      baseURL: '/api',
      headers: { Authorization: `Bearer ${localStorage.getItem('clientToken')}` },
    });

    clientApi.get('/client/keys').then(r => setKeys(r.data)).catch(() => {});
    clientApi.get('/client/usage?limit=10').then(r => setLogs(r.data.logs)).catch(() => {});
  }, []);

  function logout() {
    localStorage.removeItem('clientToken');
    localStorage.removeItem('clientUser');
    navigate('/client/login');
  }

  const totalCredits = keys.reduce((sum, k) => sum + k.creditsLimit, 0);
  const totalUsed = keys.reduce((sum, k) => sum + k.creditsUsed, 0);

  function statusBadge(status: string) {
    const cls = status === 'active' ? 'status-active' : status === 'blocked' ? 'status-blocked' : status === 'paused' ? 'status-paused' : 'status-expired';
    return <span className={`${cls} text-xs px-2 py-0.5 rounded-full font-medium`}>{status}</span>;
  }

  return (
    <div className="min-h-screen bg-bg">
      <header className="nav-header px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-fg">Kiro Manager</h1>
          <p className="text-xs text-muted">Painel do Cliente</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted">{clientName}</span>
          <button onClick={logout} className="btn-secondary !p-2" title="Sair">
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 animate-fade-in">
          <div className="card card-featured p-5">
            <p className="text-sm text-muted mb-1">Créditos Disponíveis</p>
            <p className="text-3xl font-bold text-fg">{(totalCredits - totalUsed).toLocaleString('pt-BR')}</p>
            <p className="text-xs text-muted mt-1">{totalUsed.toLocaleString('pt-BR')} usados de {totalCredits.toLocaleString('pt-BR')}</p>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-1">
              <Key size={16} className="text-accent" />
              <p className="text-sm text-muted">API Keys</p>
            </div>
            <p className="text-3xl font-bold text-fg">{keys.length}</p>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-1">
              <Activity size={16} className="text-yellow-400" />
              <p className="text-sm text-muted">Keys Ativas</p>
            </div>
            <p className="text-3xl font-bold text-fg">{keys.filter(k => k.status === 'active').length}</p>
          </div>
        </div>

        <h3 className="text-lg font-bold text-fg mb-4">Suas API Keys</h3>
        <div className="card overflow-hidden mb-8 animate-slide-up">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs text-muted font-medium px-5 py-3">Key</th>
                <th className="text-left text-xs text-muted font-medium px-5 py-3">Label</th>
                <th className="text-left text-xs text-muted font-medium px-5 py-3">Status</th>
                <th className="text-left text-xs text-muted font-medium px-5 py-3">Créditos</th>
                <th className="text-left text-xs text-muted font-medium px-5 py-3">Expira</th>
              </tr>
            </thead>
            <tbody>
              {keys.map((key) => (
                <tr key={key.id} className="border-b border-border last:border-0 hover:bg-surface-elevated transition-colors duration-200">
                  <td className="px-5 py-3.5 font-mono text-sm text-muted">{key.keyPrefix}...</td>
                  <td className="px-5 py-3.5 text-sm text-fg">{key.label}</td>
                  <td className="px-5 py-3.5">{statusBadge(key.status)}</td>
                  <td className="px-5 py-3.5 text-sm font-mono text-muted">
                    {key.creditsUsed} / {key.creditsLimit}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-muted">
                    {key.expiresAt ? new Date(key.expiresAt).toLocaleDateString('pt-BR') : '—'}
                  </td>
                </tr>
              ))}
              {keys.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-muted text-sm">Nenhuma API key vinculada</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <h3 className="text-lg font-bold text-fg mb-4">Últimas Requisições</h3>
        <div className="card overflow-hidden animate-slide-up">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs text-muted font-medium px-5 py-3">Data</th>
                <th className="text-left text-xs text-muted font-medium px-5 py-3">Modelo</th>
                <th className="text-left text-xs text-muted font-medium px-5 py-3">Status</th>
                <th className="text-left text-xs text-muted font-medium px-5 py-3">Duração</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-border last:border-0 hover:bg-surface-elevated transition-colors duration-200">
                  <td className="px-5 py-3 text-sm text-muted font-mono">{new Date(log.createdAt).toLocaleString('pt-BR')}</td>
                  <td className="px-5 py-3 text-sm text-muted font-mono">{log.model || '—'}</td>
                  <td className={`px-5 py-3 text-sm font-mono font-medium ${log.statusCode < 300 ? 'text-green-400' : 'text-red-400'}`}>{log.statusCode}</td>
                  <td className="px-5 py-3 text-sm text-muted font-mono">{log.durationMs}ms</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-muted text-sm">Nenhuma requisição registrada</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
