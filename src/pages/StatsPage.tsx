import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../api/client';
import type { Stats } from '../types/index';
import Card, { EmptyState, PageHeader } from '../components/Card';

const MEDAL = ['🥇', '🥈', '🥉'];

export default function StatsPage() {
  const { auth, activeEvent } = useApp();
  const [stats, setStats] = useState<Stats | null>(null);
  const [tab, setTab] = useState<'messages' | 'draws' | 'codenames'>('messages');

  useEffect(() => {
    if (!activeEvent || !auth.sponsorPassword) return;
    api.get(`/stats?eventId=${activeEvent._id}&sponsorPassword=${auth.sponsorPassword}`)
      .then((r) => setStats(r.data as Stats))
      .catch(() => { });
  }, [activeEvent, auth.sponsorPassword]);

  if (!auth.isAuthenticated || auth.type !== 'sponsor') {
    return (
      <div>
        <PageHeader icon="📊" title="Estatísticas" subtitle="Análise do evento" />
        <Card className="p-8 text-center">
          <EmptyState icon="🔒" title="Acesso restrito" subtitle="Apenas o patrocinador pode ver as estatísticas" />
        </Card>
      </div>
    );
  }

  if (!stats) {
    return (
      <div>
        <PageHeader icon="📊" title="Estatísticas" subtitle="Carregando dados..." />
        <Card className="p-8 text-center"><EmptyState icon="⏳" title="Carregando..." subtitle="Buscando estatísticas do evento" /></Card>
      </div>
    );
  }

  const tabs = [
    { id: 'messages', label: '✉️ Mensagens', icon: '✉️' },
    { id: 'draws', label: '🎯 Sorteios', icon: '🎯' },
    { id: 'codenames', label: '🎭 Codinomes', icon: '🎭' },
  ] as const;

  return (
    <div>
      <PageHeader icon="📊" title="Estatísticas" subtitle={`Análise completa do ${activeEvent?.name}`} />

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <Card className="p-4 text-center">
          <div className="text-3xl font-black text-blue-600">{stats.totalMessages}</div>
          <div className="text-xs text-gray-500 mt-1 font-medium">Total de Mensagens</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-3xl font-black text-purple-600">{stats.mostReceived.length}</div>
          <div className="text-xs text-gray-500 mt-1 font-medium">Participantes Ativos</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-3xl font-black text-emerald-600">{stats.whoDrawWho.length}</div>
          <div className="text-xs text-gray-500 mt-1 font-medium">Pares Sorteados</div>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-3xl font-black text-amber-500">{stats.codenameList.length}</div>
          <div className="text-xs text-gray-500 mt-1 font-medium">Codinomes</div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className="px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition-all"
            style={tab === t.id ? { background: 'linear-gradient(135deg,#dc2626,#b91c1c)', color: 'white', boxShadow: '0 4px 14px rgba(185,28,28,.25)' } : { background: 'white', color: '#6b7280', border: '2px solid #f3f4f6' }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'messages' && (
        <div className="grid md:grid-cols-2 gap-4">
          <Card className="p-5">
            <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center text-sm">📥</span>
              Mais Mensagens Recebidas
            </h3>
            {stats.mostReceived.length === 0 ? (
              <EmptyState icon="📭" title="Sem dados" subtitle="Nenhuma mensagem enviada ainda" />
            ) : (
              <div className="space-y-2">
                {stats.mostReceived.slice(0, 10).map((r, i) => (
                  <div key={r.name} className="flex items-center gap-3">
                    <span className="text-lg w-7 text-center shrink-0">{MEDAL[i] ?? `#${i + 1}`}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{r.name}</p>
                      <div className="h-1.5 bg-gray-100 rounded-full mt-1 overflow-hidden">
                        <div className="h-full rounded-full bg-blue-400 transition-all" style={{ width: `${(r.count / (stats.mostReceived[0]?.count ?? 1)) * 100}%` }} />
                      </div>
                    </div>
                    <span className="text-sm font-bold text-blue-600 shrink-0">{r.count}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
          <Card className="p-5">
            <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-pink-100 flex items-center justify-center text-sm">📤</span>
              Mais Mensagens Enviadas
            </h3>
            {stats.mostSent.length === 0 ? (
              <EmptyState icon="📭" title="Sem dados" subtitle="Nenhuma mensagem enviada ainda" />
            ) : (
              <div className="space-y-2">
                {stats.mostSent.slice(0, 10).map((r, i) => (
                  <div key={r.name} className="flex items-center gap-3">
                    <span className="text-lg w-7 text-center shrink-0">{MEDAL[i] ?? `#${i + 1}`}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{r.name}</p>
                      <div className="h-1.5 bg-gray-100 rounded-full mt-1 overflow-hidden">
                        <div className="h-full rounded-full bg-pink-400 transition-all" style={{ width: `${(r.count / (stats.mostSent[0]?.count ?? 1)) * 100}%` }} />
                      </div>
                    </div>
                    <span className="text-sm font-bold text-pink-600 shrink-0">{r.count}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === 'draws' && (
        <Card className="p-5">
          <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-purple-100 flex items-center justify-center text-sm">🎯</span>
            Quem Tirou Quem
          </h3>
          {stats.whoDrawWho.length === 0 ? (
            <EmptyState icon="🎯" title="Sorteio não realizado" subtitle="Realize o sorteio para ver os pares" />
          ) : (
            <div className="grid gap-2">
              {stats.whoDrawWho.map((pair, i) => (
                <div key={i} className="flex items-center gap-3 bg-linear-to-r from-purple-50 to-indigo-50 border border-purple-100 rounded-xl p-3.5">
                  <span className="text-xs text-purple-300 font-bold w-5 shrink-0">#{i + 1}</span>
                  <span className="font-semibold text-gray-800 text-sm flex-1">{pair.from}</span>
                  <span className="text-lg text-purple-400">→</span>
                  <span className="font-semibold text-gray-800 text-sm flex-1 text-right">{pair.to}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {tab === 'codenames' && (
        <Card className="p-5">
          <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center text-sm">🎭</span>
            Codinomes Revelados
          </h3>
          {stats.codenameList.length === 0 ? (
            <EmptyState icon="🎭" title="Nenhum codinome" subtitle="Participantes ainda não se cadastraram" />
          ) : (
            <div className="grid sm:grid-cols-2 gap-2">
              {stats.codenameList.map((c, i) => (
                <div key={i} className="flex items-center gap-3 bg-amber-50 border border-amber-100 rounded-xl p-3">
                  <span className="w-7 h-7 rounded-full bg-amber-200 text-amber-700 flex items-center justify-center text-xs font-bold shrink-0">
                    {c.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{c.name}</p>
                    <p className="text-xs text-amber-600">🎭 {c.codename}</p>

                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
