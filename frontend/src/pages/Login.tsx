import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap } from 'lucide-react';
import api from '../lib/api';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { username, password });
      localStorage.setItem('token', data.token);
      navigate('/');
    } catch {
      setError('Credenciais inválidas');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0e0d0c] px-4">
      <div className="w-full max-w-[380px]">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#d97757] to-[#b85a3a] flex items-center justify-center shadow-lg shadow-[#d97757]/20">
            <Zap size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-[18px] font-bold text-[#f5f4ef] tracking-tight">Avello AI</h1>
            <p className="text-[11px] text-[#6b6860]">Credit Pool Manager</p>
          </div>
        </div>

        <div className="bg-[#161513] rounded-2xl p-7 border border-[rgba(245,244,239,0.08)] shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          <h2 className="text-[16px] font-semibold text-[#f5f4ef] mb-1">Entrar no painel</h2>
          <p className="text-[13px] text-[#6b6860] mb-6">Acesse com suas credenciais de admin</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[12px] font-medium text-[#8a8780] mb-1.5">Usuário</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#201f1c] border border-[rgba(245,244,239,0.1)] rounded-lg text-[14px] text-[#f5f4ef] placeholder-[#4a4740] focus:outline-none focus:ring-2 focus:ring-[#d97757]/50 focus:border-[#d97757] transition-all"
                placeholder="admin"
                required
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#8a8780] mb-1.5">Senha</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#201f1c] border border-[rgba(245,244,239,0.1)] rounded-lg text-[14px] text-[#f5f4ef] placeholder-[#4a4740] focus:outline-none focus:ring-2 focus:ring-[#d97757]/50 focus:border-[#d97757] transition-all"
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <div className="px-3 py-2 rounded-lg bg-[rgba(232,93,93,0.08)] border border-[rgba(232,93,93,0.2)]">
                <p className="text-[12px] text-[#e85d5d]">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 mt-2 rounded-xl text-[14px] font-semibold text-white bg-gradient-to-b from-[#e08860] to-[#c96640] border border-[rgba(255,255,255,0.1)] shadow-[0_4px_12px_rgba(217,119,87,0.3),inset_0_1px_0_rgba(255,255,255,0.2)] hover:shadow-[0_6px_20px_rgba(217,119,87,0.4)] active:translate-y-px active:shadow-[0_2px_8px_rgba(217,119,87,0.3)] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        </div>

        <p className="text-center text-[11px] text-[#4a4740] mt-6">
          Avello AI &copy; {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
