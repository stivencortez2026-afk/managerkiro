import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Key, Users, ScrollText, LogOut, UserCircle, Zap } from 'lucide-react';

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/kiro-keys', label: 'Kiro Keys', icon: Key },
  { to: '/client-keys', label: 'Client Keys', icon: Users },
  { to: '/clients', label: 'Clientes', icon: UserCircle },
  { to: '/logs', label: 'Logs', icon: ScrollText },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem('token');
    navigate('/login');
  }

  return (
    <div className="flex h-screen bg-[#0e0d0c]">
      <aside className="w-[260px] bg-[#161513] border-r border-[rgba(245,244,239,0.08)] flex flex-col">
        <div className="p-6 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#d97757] to-[#b85a3a] flex items-center justify-center shadow-lg shadow-[#d97757]/20">
              <Zap size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-[15px] font-bold text-[#f5f4ef] tracking-tight">Avello AI</h1>
              <p className="text-[11px] text-[#6b6860] font-medium">Credit Pool Manager</p>
            </div>
          </div>
        </div>

        <div className="px-3 mb-2">
          <div className="h-px bg-gradient-to-r from-transparent via-[rgba(245,244,239,0.08)] to-transparent" />
        </div>

        <nav className="flex-1 px-3 py-2 space-y-0.5">
          {nav.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-200 ${
                  active
                    ? 'bg-[#d97757]/10 text-[#d97757] shadow-sm'
                    : 'text-[#8a8780] hover:text-[#f5f4ef] hover:bg-[rgba(245,244,239,0.04)]'
                }`}
              >
                <item.icon size={17} strokeWidth={active ? 2.2 : 1.8} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 mb-3">
          <div className="h-px bg-gradient-to-r from-transparent via-[rgba(245,244,239,0.08)] to-transparent" />
        </div>

        <div className="p-3 pb-4">
          <button
            onClick={logout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium text-[#6b6860] hover:text-[#e85d5d] hover:bg-[rgba(232,93,93,0.06)] w-full transition-all duration-200"
          >
            <LogOut size={17} strokeWidth={1.8} />
            Sair
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="p-8 max-w-[1400px]">
          {children}
        </div>
      </main>
    </div>
  );
}
