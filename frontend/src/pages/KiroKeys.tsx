import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Pause, Play, Key } from 'lucide-react';
import api from '../lib/api';

interface KiroKey {
  id: string;
  label: string;
  creditsTotal: number;
  creditsUsed: number;
  status: string;
  lastUsedAt: string | null;
  createdAt: string;
}

export default function KiroKeys() {
  const [keys, setKeys] = useState<KiroKey[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editKey, setEditKey] = useState<KiroKey | null>(null);
  const [form, setForm] = useState({ label: '', key: '', creditsTotal: '1000' });

  const load = () => api.get('/kiro-keys').then((r) => setKeys(r.data));

  useEffect(() => { load(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editKey) {
      await api.put(`/kiro-keys/${editKey.id}`, { label: form.label, creditsTotal: Number(form.creditsTotal) });
    } else {
      await api.post('/kiro-keys', { label: form.label, key: form.key, creditsTotal: Number(form.creditsTotal) });
    }
    setShowModal(false);
    setEditKey(null);
    setForm({ label: '', key: '', creditsTotal: '1000' });
    load();
  }

  async function toggleStatus(k: KiroKey) {
    const status = k.status === 'active' ? 'paused' : 'active';
    await api.put(`/kiro-keys/${k.id}`, { status });
    load();
  }

  async function remove(id: string) {
    if (!confirm('Remover esta key?')) return;
    await api.delete(`/kiro-keys/${id}`);
    load();
  }

  function openEdit(k: KiroKey) {
    setEditKey(k);
    setForm({ label: k.label, key: '', creditsTotal: String(k.creditsTotal) });
    setShowModal(true);
  }

  const statusBadge = (s: string) => {
    const styles: Record<string, string> = {
      active: 'bg-[rgba(34,197,94,0.1)] text-[#22c55e] border-[rgba(34,197,94,0.2)]',
      paused: 'bg-[rgba(251,191,36,0.1)] text-[#fbbf24] border-[rgba(251,191,36,0.2)]',
      exhausted: 'bg-[rgba(232,93,93,0.1)] text-[#e85d5d] border-[rgba(232,93,93,0.2)]',
    };
    return `inline-flex px-2 py-0.5 rounded text-[11px] font-medium border ${styles[s] || styles.paused}`;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-[22px] font-bold text-[#f5f4ef] tracking-tight">Kiro Keys</h2>
          <p className="text-[13px] text-[#6b6860] mt-1">API keys de origem cadastradas no pool</p>
        </div>
        <button
          onClick={() => { setEditKey(null); setForm({ label: '', key: '', creditsTotal: '1000' }); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold text-white bg-gradient-to-b from-[#e08860] to-[#c96640] border border-[rgba(255,255,255,0.1)] shadow-[0_4px_12px_rgba(217,119,87,0.3),inset_0_1px_0_rgba(255,255,255,0.2)] hover:shadow-[0_6px_20px_rgba(217,119,87,0.4)] active:translate-y-px transition-all duration-200"
        >
          <Plus size={16} />
          Adicionar Key
        </button>
      </div>

      <div className="rounded-xl border border-[rgba(245,244,239,0.07)] overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-[#1a1916]">
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Label</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Status</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Créditos</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Último Uso</th>
              <th className="text-right px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody>
            {keys.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-12">
                  <Key size={32} className="mx-auto text-[#3a3830] mb-3" />
                  <p className="text-[14px] text-[#6b6860]">Nenhuma key cadastrada</p>
                  <p className="text-[12px] text-[#4a4740] mt-1">Clique em "Adicionar Key" para começar</p>
                </td>
              </tr>
            ) : keys.map((k) => (
              <tr key={k.id} className="border-t border-[rgba(245,244,239,0.05)] hover:bg-[rgba(245,244,239,0.02)] transition-colors">
                <td className="px-5 py-3.5">
                  <span className="text-[14px] text-[#f5f4ef] font-medium">{k.label}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className={statusBadge(k.status)}>{k.status}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-[13px] text-[#a5a299] font-mono">
                    {k.creditsUsed.toLocaleString()} / {k.creditsTotal.toLocaleString()}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-[13px] text-[#6b6860]">
                    {k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleString('pt-BR') : '—'}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="flex gap-1 justify-end">
                    <button
                      onClick={() => toggleStatus(k)}
                      className="p-2 rounded-lg text-[#8a8780] hover:text-[#f5f4ef] hover:bg-[rgba(245,244,239,0.06)] transition-all"
                      title={k.status === 'active' ? 'Pausar' : 'Ativar'}
                    >
                      {k.status === 'active' ? <Pause size={14} /> : <Play size={14} />}
                    </button>
                    <button
                      onClick={() => openEdit(k)}
                      className="p-2 rounded-lg text-[#8a8780] hover:text-[#f5f4ef] hover:bg-[rgba(245,244,239,0.06)] transition-all"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => remove(k.id)}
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
            <h3 className="text-[16px] font-semibold text-[#f5f4ef] mb-5">
              {editKey ? 'Editar Key' : 'Nova Kiro Key'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-[#8a8780] mb-1.5">Label</label>
                <input
                  type="text"
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#201f1c] border border-[rgba(245,244,239,0.1)] rounded-lg text-[14px] text-[#f5f4ef] focus:outline-none focus:ring-2 focus:ring-[#d97757]/50 focus:border-[#d97757] transition-all"
                  placeholder="Ex: Conta Principal"
                  required
                />
              </div>
              {!editKey && (
                <div>
                  <label className="block text-[12px] font-medium text-[#8a8780] mb-1.5">API Key</label>
                  <input
                    type="text"
                    value={form.key}
                    onChange={(e) => setForm({ ...form, key: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#201f1c] border border-[rgba(245,244,239,0.1)] rounded-lg text-[14px] text-[#f5f4ef] font-mono focus:outline-none focus:ring-2 focus:ring-[#d97757]/50 focus:border-[#d97757] transition-all"
                    placeholder="sk-ant-..."
                    required
                  />
                </div>
              )}
              <div>
                <label className="block text-[12px] font-medium text-[#8a8780] mb-1.5">Total de Créditos</label>
                <input
                  type="number"
                  value={form.creditsTotal}
                  onChange={(e) => setForm({ ...form, creditsTotal: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#201f1c] border border-[rgba(245,244,239,0.1)] rounded-lg text-[14px] text-[#f5f4ef] focus:outline-none focus:ring-2 focus:ring-[#d97757]/50 focus:border-[#d97757] transition-all"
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
                  {editKey ? 'Salvar' : 'Adicionar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
