import { useEffect, useState } from 'react';
import { ScrollText, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../lib/api';

interface Log {
  id: string;
  model: string | null;
  endpoint: string;
  statusCode: number;
  tokensInput: number | null;
  tokensOutput: number | null;
  durationMs: number;
  createdAt: string;
  clientKey?: { label: string; keyPrefix: string };
}

export default function Logs() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  useEffect(() => {
    api.get(`/logs?page=${page}&limit=${limit}`).then((r) => {
      setLogs(r.data.logs);
      setTotal(r.data.total);
    });
  }, [page]);

  const totalPages = Math.ceil(total / limit);

  const statusColor = (code: number) => {
    if (code >= 200 && code < 300) return 'text-[#22c55e]';
    if (code >= 400 && code < 500) return 'text-[#fbbf24]';
    return 'text-[#e85d5d]';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-[22px] font-bold text-[#f5f4ef] tracking-tight">Logs</h2>
          <p className="text-[13px] text-[#6b6860] mt-1">Histórico de requisições ao proxy</p>
        </div>
        <span className="text-[12px] text-[#6b6860] font-mono">{total} registros</span>
      </div>

      <div className="rounded-xl border border-[rgba(245,244,239,0.07)] overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-[#1a1916]">
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Data</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Client Key</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Modelo</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Status</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Tokens</th>
              <th className="text-left px-5 py-3 text-[11px] font-semibold text-[#6b6860] uppercase tracking-wider">Duração</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-12">
                  <ScrollText size={32} className="mx-auto text-[#3a3830] mb-3" />
                  <p className="text-[14px] text-[#6b6860]">Nenhuma requisição registrada</p>
                </td>
              </tr>
            ) : logs.map((log) => (
              <tr key={log.id} className="border-t border-[rgba(245,244,239,0.05)] hover:bg-[rgba(245,244,239,0.02)] transition-colors">
                <td className="px-5 py-3">
                  <span className="text-[12px] text-[#8a8780] font-mono">
                    {new Date(log.createdAt).toLocaleString('pt-BR')}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <code className="text-[12px] text-[#a5a299] font-mono bg-[rgba(245,244,239,0.04)] px-1.5 py-0.5 rounded">
                    {log.clientKey?.keyPrefix || '—'}
                  </code>
                </td>
                <td className="px-5 py-3">
                  <span className="text-[12px] text-[#a5a299] font-mono">{log.model || '—'}</span>
                </td>
                <td className="px-5 py-3">
                  <span className={`text-[12px] font-mono font-medium ${statusColor(log.statusCode)}`}>
                    {log.statusCode}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <span className="text-[12px] text-[#8a8780] font-mono">
                    {log.tokensInput !== null ? `${log.tokensInput}→${log.tokensOutput}` : '—'}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <span className="text-[12px] text-[#8a8780] font-mono">{log.durationMs}ms</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 px-1">
          <span className="text-[12px] text-[#6b6860]">
            Página {page} de {totalPages}
          </span>
          <div className="flex gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-2 rounded-lg text-[#8a8780] hover:text-[#f5f4ef] hover:bg-[rgba(245,244,239,0.06)] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-2 rounded-lg text-[#8a8780] hover:text-[#f5f4ef] hover:bg-[rgba(245,244,239,0.06)] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
