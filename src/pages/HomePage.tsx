import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { api } from '../api/client';
import type { Participant, Announcement, SaasEvent } from '../types/index';
import type { AxiosError } from 'axios';
import Card, { Btn, Input, Select, Alert, EmptyState } from '../components/Card';

const STATUS_META = {
  open: { label: 'Inscrições Abertas', icon: '🟢', bg: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  drawn: { label: 'Sorteio Realizado', icon: '🎯', bg: 'bg-blue-100 text-blue-700 border-blue-200' },
  closed: { label: 'Encerrado', icon: '🔒', bg: 'bg-gray-100 text-gray-600 border-gray-200' },
};

export default function HomePage() {
  const { auth, setAuth, activeEvent, setActiveEvent } = useApp();
  const [loginTab, setLoginTab] = useState<'participant' | 'sponsor'>('participant');
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [drawnName, setDrawnName] = useState<string | null>(null);
  const [drawnRamal, setDrawnRamal] = useState<string | null>(null);
  const [createForm, setCreateForm] = useState({ name: '', year: new Date().getFullYear(), sponsorPassword: '' });
  const [loginForm, setLoginForm] = useState({ participantId: '', codename: '' });
  const [sponsorPassword, setSponsorPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!activeEvent) return;
    api.get(`/participants?eventId=${activeEvent._id}`).then((r) => setParticipants(r.data as Participant[])).catch(() => { });
    api.get(`/announcements?eventId=${activeEvent._id}`).then((r) => setAnnouncements(r.data as Announcement[])).catch(() => { });
  }, [activeEvent]);

  useEffect(() => {
    if (!auth.isAuthenticated || auth.type !== 'participant' || !auth.participantId || !activeEvent) return;
    api.post('/participants/login', { name: auth.participantName, codename: auth.codename, eventId: activeEvent._id })
      .then((r) => {
        const { drawnParticipant } = r.data as { drawnParticipant: Participant | null };
        if (drawnParticipant) { setDrawnName(drawnParticipant.name); setDrawnRamal(drawnParticipant.ramal); }
      }).catch(() => { });
  }, [auth, activeEvent]);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const res = await api.post('/events', createForm);
      setActiveEvent(res.data as SaasEvent);
    } catch (err) {
      setError((err as AxiosError<{ message: string }>).response?.data?.message ?? 'Erro ao criar evento');
    } finally { setLoading(false); }
  };

  const handleParticipantLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const participant = participants.find((p) => p._id === loginForm.participantId);
      if (!participant) { setError('Selecione um participante'); setLoading(false); return; }
      const res = await api.post('/participants/login', { name: participant.name, codename: loginForm.codename, eventId: activeEvent?._id });
      const { participant: p, drawnParticipant } = res.data as { participant: Participant; drawnParticipant: Participant | null };
      setAuth({ isAuthenticated: true, type: 'participant', participantId: p._id, participantName: p.name, codename: p.codename, eventId: activeEvent?._id });
      if (drawnParticipant) { setDrawnName(drawnParticipant.name); setDrawnRamal(drawnParticipant.ramal); }
    } catch (err) {
      setError((err as AxiosError<{ message: string }>).response?.data?.message ?? 'Nome ou codinome incorretos');
    } finally { setLoading(false); }
  };

  const handleSponsorLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      await api.post(`/events/${activeEvent?._id}/verify-sponsor`, { password: sponsorPassword });
      setAuth({ isAuthenticated: true, type: 'sponsor', eventId: activeEvent?._id, sponsorPassword });
    } catch (err) {
      setError((err as AxiosError<{ message: string }>).response?.data?.message ?? 'Senha incorreta');
    } finally { setLoading(false); }
  };

  if (!activeEvent) {
    return (
      <div className="max-w-md mx-auto mt-6">
        <div className="text-center mb-8">
          <div className="text-7xl mb-4">🎁</div>
          <h1 className="text-4xl font-black" style={{ background: 'linear-gradient(135deg, #b91c1c, #166534)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>SAAS</h1>
          <p className="text-gray-500 mt-2">Sistema de Apoio a Amigo Secreto</p>
        </div>
        <Card className="p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <span>🎄</span> Criar Novo Evento
          </h2>
          {error && <Alert type="error" message={error} />}
          <form onSubmit={handleCreateEvent} className="space-y-4">
            <Input label="Nome do Evento" type="text" value={createForm.name} onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))} placeholder="Ex: Amigo Secreto TI 2026" required />
            <Input label="Ano" type="number" value={createForm.year} onChange={(e) => setCreateForm((f) => ({ ...f, year: +e.target.value }))} required />
            <Input label="Senha do Patrocinador" type="password" value={createForm.sponsorPassword} onChange={(e) => setCreateForm((f) => ({ ...f, sponsorPassword: e.target.value }))} placeholder="Senha para administrar o evento" required />
            <Btn type="submit" disabled={loading} size="lg" className="w-full mt-2">
              {loading ? '⏳ Criando...' : '🎄 Criar Evento'}
            </Btn>
          </form>
        </Card>
      </div>
    );
  }

  const meta = STATUS_META[activeEvent.status];

  if (!auth.isAuthenticated) {
    return (
      <div>
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🎄</div>
          <h2 className="text-3xl font-black text-gray-800">{activeEvent.name}</h2>
          <div className="flex items-center justify-center gap-2 mt-3">
            <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold border ${meta.bg}`}>
              {meta.icon} {meta.label}
            </span>
            <span className="text-gray-400 text-sm">{activeEvent.year}</span>
          </div>
          <p className="text-gray-500 mt-2 text-sm">{participants.length} participante{participants.length !== 1 ? 's' : ''} inscrito{participants.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex rounded-xl overflow-hidden border border-gray-100 mb-5">
              {(['participant', 'sponsor'] as const).map((tab) => (
                <button key={tab} onClick={() => { setLoginTab(tab); setError(''); }}
                  className="flex-1 py-2.5 text-sm font-semibold cursor-pointer transition-all"
                  style={loginTab === tab ? { background: 'linear-gradient(135deg, #dc2626, #b91c1c)', color: 'white' } : { background: '#f9fafb', color: '#6b7280' }}
                >
                  {tab === 'participant' ? '🎅 Participante' : '👑 Patrocinador'}
                </button>
              ))}
            </div>
            {error && <Alert type="error" message={error} />}
            {loginTab === 'participant' ? (
              <form onSubmit={handleParticipantLogin} className="space-y-4">
                <Select label="Seu Nome" value={loginForm.participantId} onChange={(e) => setLoginForm((f) => ({ ...f, participantId: e.target.value }))} required>
                  <option value="">Selecione seu nome...</option>
                  {participants.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                </Select>
                <Input label="🎭 Codinome Secreto" type="text" value={loginForm.codename} onChange={(e) => setLoginForm((f) => ({ ...f, codename: e.target.value }))} placeholder="Apenas você conhece..." required />
                <Btn type="submit" disabled={loading} size="lg" className="w-full">
                  {loading ? '⏳ Entrando...' : '🎁 Entrar'}
                </Btn>
                {activeEvent.status === 'open' && (
                  <p className="text-center text-sm text-gray-500">Ainda não inscrito? <Link to="/participantes" className="text-red-600 font-semibold hover:underline">Cadastrar-se</Link></p>
                )}
              </form>
            ) : (
              <form onSubmit={handleSponsorLogin} className="space-y-4">
                <Input label="🔑 Senha do Patrocinador" type="password" value={sponsorPassword} onChange={(e) => setSponsorPassword(e.target.value)} placeholder="••••••••" required />
                <Btn type="submit" disabled={loading} size="lg" className="w-full">
                  {loading ? '⏳ Entrando...' : '👑 Entrar como Patrocinador'}
                </Btn>
              </form>
            )}
          </Card>
          <Card className="p-6">
            <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center text-sm">📢</span>
              Avisos do Evento
            </h3>
            {announcements.length === 0
              ? <EmptyState icon="🔇" title="Nenhum aviso ainda" subtitle="Os comunicados aparecerão aqui" />
              : (
                <div className="space-y-3">
                  {announcements.slice(0, 4).map((a) => (
                    <div key={a._id} className="bg-amber-50 border-l-4 border-amber-400 rounded-r-xl px-4 py-3">
                      <p className="text-sm text-gray-700 leading-relaxed">{a.content}</p>
                      <p className="text-xs text-amber-500 mt-1.5 font-medium">{new Date(a.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}</p>
                    </div>
                  ))}
                </div>
              )}
          </Card>
        </div>
      </div>
    );
  }

  const dashboardLinks =
    auth.type === 'participant'
      ? [
          { path: '/mensagens', icon: '✉️', title: 'Mensagens', desc: 'Sua caixa de entrada', bg: 'linear-gradient(135deg,#3b82f6,#1d4ed8)' },
          { path: '/sugestoes', icon: '🎀', title: 'Lista de Presentes', desc: 'Gerencie suas sugestões', bg: 'linear-gradient(135deg,#ec4899,#be185d)' },
          { path: '/avisos', icon: '📢', title: 'Avisos', desc: 'Comunicados do evento', bg: 'linear-gradient(135deg,#f59e0b,#d97706)' },
        ]
      : [
          { path: '/sorteio', icon: '🎯', title: 'Sorteio', desc: 'Gerenciar sorteio', bg: 'linear-gradient(135deg,#8b5cf6,#6d28d9)' },
          { path: '/participantes', icon: '👥', title: 'Participantes', desc: `${participants.length} inscritos`, bg: 'linear-gradient(135deg,#10b981,#065f46)' },
          { path: '/avisos', icon: '📢', title: 'Avisos', desc: 'Publicar comunicados', bg: 'linear-gradient(135deg,#f59e0b,#d97706)' },
        ];

  return (
    <div>
      <div className="rounded-3xl p-7 mb-8 text-white relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #b91c1c 0%, #991b1b 50%, #166534 100%)' }}>
        <div className="absolute right-4 top-4 text-6xl opacity-20 pointer-events-none">🎄</div>
        <div className="absolute right-24 bottom-2 text-4xl opacity-10 pointer-events-none">⭐</div>
        <p className="text-red-200 text-sm font-medium mb-1">Bem-vindo de volta!</p>
        <h2 className="text-3xl font-black">
          {auth.type === 'sponsor' ? '👑 Patrocinador' : `🎅 ${auth.participantName}`}
        </h2>
        {auth.type === 'participant' && auth.codename && (
          <p className="text-red-200 mt-1">Codinome: <span className="text-white font-bold">🎭 {auth.codename}</span></p>
        )}
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold border border-white/30">
            {meta.icon} {meta.label}
          </span>
          <span className="text-red-200 text-xs">{activeEvent.name} · {activeEvent.year}</span>
        </div>
        {auth.type === 'participant' && drawnName && activeEvent.status !== 'open' && (
          <div className="mt-4 bg-white/15 backdrop-blur-sm rounded-2xl p-4 border border-white/20 inline-block">
            <p className="text-red-200 text-xs mb-1">🎯 Seu amigo secreto é:</p>
            <p className="text-xl font-black">{drawnName}</p>
            <p className="text-red-200 text-sm">📞 Ramal: {drawnRamal}</p>
          </div>
        )}
      </div>
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        {dashboardLinks.map((item) => (
          <Link key={item.path} to={item.path}
            className="group relative rounded-2xl p-5 text-white overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            style={{ background: item.bg }}
          >
            <div className="text-3xl mb-2">{item.icon}</div>
            <div className="font-bold text-lg">{item.title}</div>
            <div className="text-white/70 text-sm">{item.desc}</div>
            <div className="absolute right-3 bottom-3 text-5xl opacity-15 group-hover:opacity-25 transition-opacity pointer-events-none">{item.icon}</div>
          </Link>
        ))}
      </div>
      {announcements.length > 0 && (
        <Card className="p-6">
          <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center text-sm">📢</span>
            Últimos Avisos
          </h3>
          <div className="space-y-3">
            {announcements.slice(0, 3).map((a) => (
              <div key={a._id} className="bg-amber-50 border-l-4 border-amber-400 rounded-r-xl px-4 py-3">
                <p className="text-sm text-gray-700 leading-relaxed">{a.content}</p>
                <p className="text-xs text-amber-500 mt-1.5 font-medium">{new Date(a.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
