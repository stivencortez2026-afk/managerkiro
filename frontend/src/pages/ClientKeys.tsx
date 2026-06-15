import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, RotateCcw, Copy, Check, Users } from 'lucide-react';
import api from '../lib/api';

interface ClientKey {
  id: string;
  label: string;
  keyPrefix: string;
  creditsLimit: number;
  creditsUsed: number;
  status: string;
  expiresAt: string | null;
  createdAt: string;
  clientId: string | null;
}

export default function ClientKeys() {
  const [keys, setKeys] = useState<ClientKey[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [generatedKey, setGeneratedKey] = useState('');
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ label: '', creditsLimit: '100' });

  const load = () => api.get('/client-keys').then((r) => setKeys(r.data));

  useEffect(() => { load(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const { data } = await api.post('/client-keys', {
      label: form.label,
      creditsLimit: Number(form.creditsLimit),
    });
    setGeneratedKey(data.key);
    setForm({ label: '', creditsLimit: '100' });
    load();
  }

  async function reset(id: string) {
    await api.post(`/client-keys/${id}/reset`);
    load();
  }

  async function remove(id: string) {
    if (!confirm('Remover esta key?')) return;
    await api.delete(`/client-keys/${id}`);
    load();
  }

  function copyKey() {
    navigator.clipboard.writeText(generatedKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const statusBadge = (s: string) => {
    const styles: Record<string, string> = {
      active: 'bg-[rgba(34,197,94,0.1)] text-[#22c55e] border-[rgba(34,197,94,0.2)]',
      paused: 'bg-[rgba(251,191,36,0.1)] text-[#fbbf24] border-[rgba(251,191,36,0.2)]',
      blocked: 'bg-[rgba(232,93,93,0.1)] text-[#e85d5d] border-[rgba(232,93,93,0.2)]',
      expired: 'bg-[rgba(120,113,108,0.1)] text-[#78716c] border-[rgba(120,113,108,0.2)]',
    };
    return `inline-flex px-2 py-0.5 rounded text-[11px] font-medium border ${styles[s] || styles.paused}`;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-[22px] font-bold text-[#f5f4ef] tracking-tight">Client Keys</h2>
          <p className="text-[13px] text-[#6b6860] mt-1">Keys geradas para clientes usarem o proxy</p>
        </div>
        <button
          onClick={() => { setGeneratedKey(''); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold text-white bg-gradient-to-b from-[#e08860] to-[#c96640] border border-[rgba(255,255,255,0.1)] shadow-[0_4px_12px_rgba(217,119,87,0.3),inset_0_1px_0_rgba(255,255,255,0.2)] hover:shadow-[0_6px_20px_rgba(217,119,87,0.4)] active:translate-y-px transition-all duration-200"
        >
          <Plus size={16} />
          Gerar Key
        </button>
      </div>

      <div className="rounded-xl border border-[rgba(245,244,239,0.07)] overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-[#1a1916]">
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Key</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Label</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Status</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Créditos</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Expira</th>
              <th className="text-right px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody>
            {keys.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12">
                  <Users size={32} className="mx-auto text-[#3a3830] mb-3" />
                  <p className="text-[14px] text-[#6b6860]">Nenhuma client key gerada</p>
                </td>
              </tr>
            ) : keys.map((k) => (
              <tr key={k.id} className="border-t border-[rgba(245,244,239,0.05)] hover:bg-[rgba(245,244,239,0.02)] transition-colors">
                <td className="px-5 py-3.5">
                  <code className="text-[13px] text-[#a5a299] font-mono bg-[rgba(245,244,239,0.04)] px-2 py-0.5 rounded">
                    {k.keyPrefix}...
                  </code>
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-[14px] text-[#f5f4ef] font-medium">{k.label}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className={statusBadge(k.status)}>{k.status}</span>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] text-[#a5a299] font-mono">
                      {k.creditsUsed} / {k.creditsLimit}
                    </span>
                    <div className="w-16 h-1 bg-[rgba(245,244,239,0.06)] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#d97757]"
                        style={{ width: `${Math.min((k.creditsUsed / k.creditsLimit) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-[13px] text-[#6b6860]">
                    {k.expiresAt ? new Date(k.expiresAt).toLocaleDateString('pt-BR') : '—'}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="flex gap-1 justify-end">
                    <button
                      onClick={() => reset(k.id)}
                      className="p-2 rounded-lg text-[#8a8780] hover:text-[#22c55e] hover:bg-[rgba(34,197,94,0.06)] transition-all"
                      title="Resetar créditos"
                    >
                      <RotateCcw size={14} />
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
            {generatedKey ? (
              <div>
                <h3 className="text-[16px] font-semibold text-[#f5f4ef] mb-2">Key gerada com sucesso</h3>
                <p className="text-[12px] text-[#e85d5d] mb-4">Copie agora. Esta key não será exibida novamente.</p>
                <div className="flex items-center gap-2 p-3 bg-[#201f1c] rounded-lg border border-[rgba(245,244,239,0.1)]">
                  <code className="flex-1 text-[12px] text-[#f5f4ef] font-mono break-all">{generatedKey}</code>
                  <button
                    onClick={copyKey}
                    className="p-2 rounded-md hover:bg-[rgba(245,244,239,0.06)] text-[#8a8780] hover:text-[#f5f4ef] transition-all"
                  >
                    {copied ? <Check size={16} className="text-[#22c55e]" /> : <Copy size={16} />}
                  </button>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-full mt-4 py-2.5 rounded-xl text-[13px] font-medium text-[#a5a299] bg-[rgba(245,244,239,0.04)] border border-[rgba(245,244,239,0.1)] hover:bg-[rgba(245,244,239,0.08)] transition-all"
                >
                  Fechar
                </button>
              </div>
            ) : (
              <>
                <h3 className="text-[16px] font-semibold text-[#f5f4ef] mb-5">Nova Client Key</h3>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div>
                    <label className="block text-[12px] font-medium text-[#8a8780] mb-1.5">Label</label>
                    <input
                      type="text"
                      value={form.label}
                      onChange={(e) => setForm({ ...form, label: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#201f1c] border border-[rgba(245,244,239,0.1)] rounded-lg text-[14px] text-[#f5f4ef] focus:outline-none focus:ring-2 focus:ring-[#d97757]/50 focus:border-[#d97757] transition-all"
                      placeholder="Ex: Cliente João"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-medium text-[#8a8780] mb-1.5">Limite de Créditos</label>
                    <input
                      type="number"
                      value={form.creditsLimit}
                      onChange={(e) => setForm({ ...form, creditsLimit: e.target.value })}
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
                      Gerar
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
