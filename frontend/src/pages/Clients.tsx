import { useEffect, useState } from 'react';
import { Plus, Trash2, UserCircle, Ban, CheckCircle } from 'lucide-react';
import api from '../lib/api';

interface Client {
  id: string;
  name: string;
  email: string;
  status: string;
  createdAt: string;
  _count?: { keys: number };
}

export default function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const load = () => api.get('/clients').then((r) => setClients(r.data));

  useEffect(() => { load(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await api.post('/clients', form);
    setShowModal(false);
    setForm({ name: '', email: '', password: '' });
    load();
  }

  async function toggleStatus(c: Client) {
    const status = c.status === 'active' ? 'suspended' : 'active';
    await api.put(`/clients/${c.id}`, { status });
    load();
  }

  async function remove(id: string) {
    if (!confirm('Remover este cliente e todas as suas keys?')) return;
    await api.delete(`/clients/${id}`);
    load();
  }

  const statusBadge = (s: string) => {
    const styles: Record<string, string> = {
      active: 'bg-[rgba(34,197,94,0.1)] text-[#22c55e] border-[rgba(34,197,94,0.2)]',
      suspended: 'bg-[rgba(232,93,93,0.1)] text-[#e85d5d] border-[rgba(232,93,93,0.2)]',
    };
    return `inline-flex px-2 py-0.5 rounded text-[11px] font-medium border ${styles[s] || styles.active}`;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-[22px] font-bold text-[#f5f4ef] tracking-tight">Clientes</h2>
          <p className="text-[13px] text-[#6b6860] mt-1">Clientes cadastrados na plataforma</p>
        </div>
        <button
          onClick={() => { setForm({ name: '', email: '', password: '' }); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold text-white bg-gradient-to-b from-[#e08860] to-[#c96640] border border-[rgba(255,255,255,0.1)] shadow-[0_4px_12px_rgba(217,119,87,0.3),inset_0_1px_0_rgba(255,255,255,0.2)] hover:shadow-[0_6px_20px_rgba(217,119,87,0.4)] active:translate-y-px transition-all duration-200"
        >
          <Plus size={16} />
          Novo Cliente
        </button>
      </div>

      <div className="rounded-xl border border-[rgba(245,244,239,0.07)] overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-[#1a1916]">
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Nome</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Email</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Status</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Desde</th>
              <th className="text-right px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody>
            {clients.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-12">
                  <UserCircle size={32} className="mx-auto text-[#3a3830] mb-3" />
                  <p className="text-[14px] text-[#6b6860]">Nenhum cliente cadastrado</p>
                </td>
              </tr>
            ) : clients.map((c) => (
              <tr key={c.id} className="border-t border-[rgba(245,244,239,0.05)] hover:bg-[rgba(245,244,239,0.02)] transition-colors">
                <td className="px-5 py-3.5">
                  <span className="text-[14px] text-[#f5f4ef] font-medium">{c.name}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-[13px] text-[#a5a299]">{c.email}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className={statusBadge(c.status)}>{c.status}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-[13px] text-[#6b6860]">{new Date(c.createdAt).toLocaleDateString('pt-BR')}</span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="flex gap-1 justify-end">
                    <button
                      onClick={() => toggleStatus(c)}
                      className="p-2 rounded-lg text-[#8a8780] hover:text-[#fbbf24] hover:bg-[rgba(251,191,36,0.06)] transition-all"
                      title={c.status === 'active' ? 'Suspender' : 'Ativar'}
                    >
                      {c.status === 'active' ? <Ban size={14} /> : <CheckCircle size={14} />}
                    </button>
                    <button
                      onClick={() => remove(c.id)}
                      className="p-2 rounded-lg text-[#8a8780] hover:text-[#e85d5d] hover:bg-[rgba(232,93,93,0.06)] transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.6)] backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1916] rounded-2xl w-full max-w-md p-6 border border-[rgba(245,244,239,0.1)] shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <h3 className="text-[16px] font-semibold text-[#f5f4ef] mb-5">Novo Cliente</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-[#8a8780] mb-1.5">Nome</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#201f1c] border border-[rgba(245,244,239,0.1)] rounded-lg text-[14px] text-[#f5f4ef] focus:outline-none focus:ring-2 focus:ring-[#d97757]/50 focus:border-[#d97757] transition-all"
                  placeholder="Nome do cliente"
                  required
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#8a8780] mb-1.5">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#201f1c] border border-[rgba(245,244,239,0.1)] rounded-lg text-[14px] text-[#f5f4ef] focus:outline-none focus:ring-2 focus:ring-[#d97757]/50 focus:border-[#d97757] transition-all"
                  placeholder="email@exemplo.com"
                  required
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#8a8780] mb-1.5">Senha</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#201f1c] border border-[rgba(245,244,239,0.1)] rounded-lg text-[14px] text-[#f5f4ef] focus:outline-none focus:ring-2 focus:ring-[#d97757]/50 focus:border-[#d97757] transition-all"
                  placeholder="Senha de acesso do cliente"
                  required
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 rounded-xl text-[13px] font-medium text-[#a5a299] bg-[rgba(245,244,239,0.04)] border border-[rgba(245,244,239,0.1)] hover:bg-[rgba(245,244,239,0.08)] transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl text-[13px] font-semibold text-white bg-gradient-to-b from-[#e08860] to-[#c96640] shadow-[0_4px_12px_rgba(217,119,87,0.3),inset_0_1px_0_rgba(255,255,255,0.2)] hover:shadow-[0_6px_20px_rgba(217,119,87,0.4)] transition-all"
                >
                  Criar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
