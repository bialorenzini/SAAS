import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../api/client';
import type { Participant, SaasEvent } from '../types/index';
import type { AxiosError } from 'axios';
import Card, { Btn, Alert, EmptyState, PageHeader } from '../components/Card';

export default function DrawPage() {
  const { auth, activeEvent, setActiveEvent } = useApp();
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [drawResult, setDrawResult] = useState<{ from: string; to: string }[]>([]);
  const [warning, setWarning] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!activeEvent) return;
    api.get(`/participants?eventId=${activeEvent._id}`).then((r) => setParticipants(r.data as Participant[])).catch(() => { });
    if (activeEvent.status === 'drawn') {
      api.get(`/draw/result?eventId=${activeEvent._id}&sponsorPassword=${auth.sponsorPassword}`)
        .then((r) => setDrawResult(r.data as { from: string; to: string }[]))
        .catch(() => { });
    }
  }, [activeEvent]);

  const handleDraw = async () => {
    if (!confirm(`Realizar o sorteio com ${participants.length} participantes? Esta ação não pode ser desfeita.`)) return;
    setError(''); setWarning(''); setLoading(true);
    try {
      const res = await api.post('/draw', { eventId: activeEvent?._id, sponsorPassword: auth.sponsorPassword });
      const { pairs, warning: w, event } = res.data as { pairs: { from: string; to: string }[]; warning?: string; event: SaasEvent };
      setDrawResult(pairs);
      setActiveEvent(event);
      if (w) setWarning(w);
    } catch (err) {
      setError((err as AxiosError<{ message: string }>).response?.data?.message ?? 'Erro ao realizar o sorteio');
    } finally { setLoading(false); }
  };

  const handleClose = async () => {
    if (!confirm('Encerrar o evento? Os participantes não poderão mais ver os sorteados.')) return;
    try {
      const res = await api.patch(`/events/${activeEvent?._id}/status`, { status: 'closed', sponsorPassword: auth.sponsorPassword });
      setActiveEvent(res.data as SaasEvent);
    } catch { setError('Erro ao encerrar evento'); }
  };

  const handleReopen = async () => {
    if (!confirm('Reabrir inscrições? O sorteio será desfeito.')) return;
    try {
      const res = await api.patch(`/events/${activeEvent?._id}/status`, { status: 'open', sponsorPassword: auth.sponsorPassword });
      setActiveEvent(res.data as SaasEvent);
      setDrawResult([]);
    } catch { setError('Erro ao reabrir evento'); }
  };

  if (!auth.isAuthenticated || auth.type !== 'sponsor') {
    return (
      <div>
        <PageHeader icon="🎯" title="Sorteio" subtitle="Gerenciamento do sorteio" />
        <Card className="p-8 text-center">
          <EmptyState icon="🔒" title="Acesso restrito" subtitle="Apenas o patrocinador pode gerenciar o sorteio" />
        </Card>
      </div>
    );
  }

  const statusConfig = {
    open: { label: 'Inscrições Abertas', icon: '🟢', color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
    drawn: { label: 'Sorteio Realizado', icon: '🎯', color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200' },
    closed: { label: 'Evento Encerrado', icon: '🔒', color: 'text-gray-600', bg: 'bg-gray-50 border-gray-200' },
  };
  const sc = statusConfig[activeEvent?.status ?? 'open'];

  return (
    <div>
      <PageHeader icon="🎯" title="Sorteio" subtitle="Controle e gerenciamento do sorteio de amigo secreto" />

      {error && <Alert type="error" message={error} />}
      {warning && (
        <div className="mb-4 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <span className="text-xl">⚠️</span>
          <p className="text-sm text-amber-800">{warning}</p>
        </div>
      )}

      {/* Status card */}
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <Card className="p-5">
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Status</p>
          <div className={`inline-flex items-center gap-2 text-sm font-bold ${sc.color}`}>{sc.icon} {sc.label}</div>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Participantes</p>
          <div className="text-2xl font-black text-gray-800">{participants.length}</div>
        </Card>
        <Card className="p-5">
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Evento</p>
          <div className="text-sm font-bold text-gray-700 truncate">{activeEvent?.name}</div>
        </Card>
      </div>

      {/* Actions */}
      <Card className="p-6 mb-6">
        <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><span>⚙️</span> Ações</h2>
        <div className="flex flex-wrap gap-3">
          {activeEvent?.status === 'open' && (
            <Btn onClick={handleDraw} disabled={loading || participants.length < 3} size="lg">
              {loading ? '⏳ Sorteando...' : `🎯 Realizar Sorteio (${participants.length} participantes)`}
            </Btn>
          )}
          {activeEvent?.status === 'drawn' && (
            <>
              <Btn onClick={handleClose} variant="secondary">🔒 Encerrar Evento</Btn>
              <Btn onClick={handleReopen} variant="ghost">🔄 Reabrir Inscrições</Btn>
            </>
          )}
          {activeEvent?.status === 'closed' && (
            <Btn onClick={handleReopen} variant="secondary">🔄 Reabrir Evento</Btn>
          )}
        </div>
        {activeEvent?.status === 'open' && participants.length < 3 && (
          <p className="text-xs text-amber-600 mt-3 flex items-center gap-1">
            ⚠️ São necessários pelo menos 3 participantes para realizar o sorteio
          </p>
        )}
      </Card>

      {/* Draw results */}
      {drawResult.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-gray-800 flex items-center gap-2">
              <span>🎉</span> Resultado do Sorteio
              <span className="text-xs bg-blue-100 text-blue-600 font-semibold px-2 py-0.5 rounded-full">{drawResult.length} pares</span>
            </h2>
            <button
              onClick={() => setRevealed((r) => !r)}
              className="text-sm text-gray-500 hover:text-gray-700 cursor-pointer flex items-center gap-1 transition-colors"
            >
              {revealed ? '🙈 Ocultar' : '👁 Revelar'}
            </button>
          </div>
          <div className="grid gap-2">
            {drawResult.map((pair, i) => (
                <div key={i} className="flex items-center gap-3 border border-purple-100 rounded-xl p-3.5" style={{ background: 'linear-gradient(to right, #faf5ff, #eff6ff)' }}>
                <span className="text-xs text-purple-400 font-bold w-6 shrink-0">#{i + 1}</span>
                <span className="font-semibold text-gray-800 text-sm flex-1">{pair.from}</span>
                <span className="text-lg">→</span>
                <span className={`flex-1 text-sm font-semibold text-right ${revealed ? 'text-gray-800' : 'text-transparent bg-gray-200 rounded select-none'}`} style={!revealed ? { userSelect: 'none' } : undefined}>
                  {revealed ? pair.to : '••••••••••'}
                </span>
              </div>
            ))}
          </div>
          {!revealed && (
            <p className="text-xs text-center text-gray-400 mt-3">Clique em "Revelar" para ver quem tirou quem</p>
          )}
        </Card>
      )}
    </div>
  );
}
