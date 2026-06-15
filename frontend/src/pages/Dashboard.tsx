import { useEffect, useState } from 'react';
import { Key, Users, Activity, Database, TrendingUp, Zap } from 'lucide-react';
import api from '../lib/api';

interface Stats {
  kiroKeys: { total: number; active: number; totalCreditsPool: number; totalCreditsUsed: number; totalCreditsAvailable: number };
  clientKeys: { total: number; active: number; blocked: number; totalCreditsAllocated: number; totalCreditsConsumed: number };
  requests: { last24h: number; daily: Record<string, number> };
  clientKeyStats: Array<{
    id: string;
    label: string;
    keyPrefix: string;
    status: string;
    creditsLimit: number;
    creditsUsed: number;
    totalRequests: number;
    requests24h: number;
    clientName: string;
  }>;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.get('/dashboard/stats').then((r) => setStats(r.data));
  }, []);

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-[#a5a299]">Carregando métricas...</div>
      </div>
    );
  }

  const creditPercent = stats.kiroKeys.totalCreditsPool > 0
    ? Math.round((stats.kiroKeys.totalCreditsUsed / stats.kiroKeys.totalCreditsPool) * 100)
    : 0;

  const cards = [
    {
      label: 'Créditos Disponíveis',
      value: stats.kiroKeys.totalCreditsAvailable.toLocaleString('pt-BR'),
      sub: `${stats.kiroKeys.totalCreditsUsed.toLocaleString('pt-BR')} usados de ${stats.kiroKeys.totalCreditsPool.toLocaleString('pt-BR')}`,
      icon: Database,
      color: '#4ade80',
      percent: 100 - creditPercent,
    },
    {
      label: 'Kiro Keys Ativas',
      value: `${stats.kiroKeys.active} / ${stats.kiroKeys.total}`,
      sub: 'Keys de origem cadastradas',
      icon: Key,
      color: '#60a5fa',
    },
    {
      label: 'Client Keys Ativas',
      value: `${stats.clientKeys.active} / ${stats.clientKeys.total}`,
      sub: `${stats.clientKeys.blocked} bloqueadas`,
      icon: Users,
      color: '#c084fc',
    },
    {
      label: 'Requisições (24h)',
      value: stats.requests.last24h.toLocaleString('pt-BR'),
      sub: 'Últimas 24 horas',
      icon: Activity,
      color: '#fbbf24',
    },
  ];

  // Dados do gráfico
  const dailyData = Object.entries(stats.requests.daily || {});
  const maxDaily = Math.max(...dailyData.map(([, v]) => v), 1);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#f5f4ef]">Dashboard</h2>
          <p className="text-sm text-[#a5a299] mt-1">Visão geral do sistema</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#24231f] border border-[rgba(245,244,239,0.08)]">
          <Zap size={14} className="text-[#d97757]" />
          <span className="text-xs text-[#a5a299]">Atualizado agora</span>
        </div>
      </div>

      {/* Cards de métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="relative overflow-hidden bg-[#24231f] border border-[rgba(245,244,239,0.08)] rounded-xl p-5 transition-all duration-200 hover:border-[rgba(217,119,87,0.3)] hover:shadow-[0_0_20px_rgba(217,119,87,0.08)]"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg" style={{ backgroundColor: `${card.color}15` }}>
                <card.icon size={18} style={{ color: card.color }} />
              </div>
              <span className="text-xs font-medium text-[#a5a299] uppercase tracking-wider">{card.label}</span>
            </div>
            <p className="text-3xl font-bold text-[#f5f4ef] mb-1">{card.value}</p>
            <p className="text-xs text-[#a5a299]">{card.sub}</p>
            {card.percent !== undefined && (
              <div className="mt-3">
                <div className="h-1.5 bg-[#1a1918] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${card.percent}%`,
                      background: `linear-gradient(90deg, ${card.color}, ${card.color}88)`,
                    }}
                  />
                </div>
                <p className="text-[10px] text-[#a5a299] mt-1">{card.percent}% disponível</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Gráfico de requisições */}
      <div className="bg-[#24231f] border border-[rgba(245,244,239,0.08)] rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <TrendingUp size={18} className="text-[#d97757]" />
          <h3 className="text-lg font-semibold text-[#f5f4ef]">Requisições por Dia</h3>
          <span className="text-xs text-[#a5a299] ml-auto">Últimos 7 dias</span>
        </div>
        <div className="flex items-end gap-2 h-40">
          {dailyData.map(([date, count]) => {
            const height = maxDaily > 0 ? (count / maxDaily) * 100 : 0;
            const dayLabel = new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short' });
            return (
              <div key={date} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-xs text-[#a5a299] font-mono">{count}</span>
                <div className="w-full flex justify-center">
                  <div
                    className="w-8 rounded-t-md transition-all duration-300"
                    style={{
                      height: `${Math.max(height, 4)}%`,
                      background: count > 0
                        ? 'linear-gradient(180deg, #d97757, #d9775744)'
                        : '#2d2c27',
                    }}
                  />
                </div>
                <span className="text-[10px] text-[#a5a299] capitalize">{dayLabel}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tabela de consumo por Client Key */}
      <div className="bg-[#24231f] border border-[rgba(245,244,239,0.08)] rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Users size={18} className="text-[#c084fc]" />
          <h3 className="text-lg font-semibold text-[#f5f4ef]">Consumo por API Key</h3>
          <span className="text-xs text-[#a5a299] ml-auto">{stats.clientKeyStats.length} keys</span>
        </div>
        {stats.clientKeyStats.length === 0 ? (
          <p className="text-[#a5a299] text-sm text-center py-8">Nenhuma client key cadastrada</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[rgba(245,244,239,0.06)]">
                  <th className="text-left text-xs font-medium text-[#a5a299] uppercase tracking-wider pb-3 pr-4">Cliente</th>
                  <th className="text-left text-xs font-medium text-[#a5a299] uppercase tracking-wider pb-3 pr-4">Key</th>
                  <th className="text-left text-xs font-medium text-[#a5a299] uppercase tracking-wider pb-3 pr-4">Status</th>
                  <th className="text-right text-xs font-medium text-[#a5a299] uppercase tracking-wider pb-3 pr-4">Créditos</th>
                  <th className="text-right text-xs font-medium text-[#a5a299] uppercase tracking-wider pb-3 pr-4">Total Req.</th>
                  <th className="text-right text-xs font-medium text-[#a5a299] uppercase tracking-wider pb-3">24h</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(245,244,239,0.04)]">
                {stats.clientKeyStats.map((ck) => {
                  const usagePercent = ck.creditsLimit > 0 ? Math.round((ck.creditsUsed / ck.creditsLimit) * 100) : 0;
                  const statusColors: Record<string, string> = {
                    active: '#4ade80',
                    blocked: '#f87171',
                    paused: '#fbbf24',
                    expired: '#6b7280',
                  };
                  const statusColor = statusColors[ck.status] || '#6b7280';
                  return (
                    <tr key={ck.id} className="group hover:bg-[rgba(245,244,239,0.02)] transition-colors">
                      <td className="py-3 pr-4">
                        <span className="text-sm text-[#f5f4ef]">{ck.clientName}</span>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex flex-col">
                          <span className="text-sm text-[#f5f4ef]">{ck.label}</span>
                          <span className="text-[10px] font-mono text-[#a5a299]">{ck.keyPrefix}...</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className="inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full"
                          style={{
                            color: statusColor,
                            backgroundColor: `${statusColor}15`,
                          }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: statusColor }} />
                          {ck.status}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-right">
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-sm text-[#f5f4ef] font-mono">
                            {ck.creditsUsed}/{ck.creditsLimit}
                          </span>
                          <div className="w-16 h-1 bg-[#1a1918] rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${usagePercent}%`,
                                backgroundColor: usagePercent > 90 ? '#f87171' : usagePercent > 70 ? '#fbbf24' : '#4ade80',
                              }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-right">
                        <span className="text-sm font-mono text-[#f5f4ef]">{ck.totalRequests.toLocaleString('pt-BR')}</span>
                      </td>
                      <td className="py-3 text-right">
                        <span className="text-sm font-mono text-[#d97757] font-medium">{ck.requests24h}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
