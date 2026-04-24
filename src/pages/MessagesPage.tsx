import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../api/client';
import type { Message, Participant } from '../types/index';
import type { AxiosError } from 'axios';
import Card, { Btn, Alert, EmptyState, PageHeader } from '../components/Card';

export default function MessagesPage() {
  const { auth, activeEvent } = useApp();
  const [inbox, setInbox] = useState<Message[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [toId, setToId] = useState('');
  const [content, setContent] = useState('');
  const [tab, setTab] = useState<'inbox' | 'compose'>('inbox');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const SYSTEM_CODENAME = '🎁 Sistema';
  const unread = inbox.filter((m) => !m.isRead && m.fromCodename !== SYSTEM_CODENAME).length;

  const loadInbox = () => {
    if (!auth.participantId || !activeEvent) return;
    api.get(`/messages/inbox/${auth.participantId}?eventId=${activeEvent._id}`)
      .then((r) => {
        setInbox(r.data as Message[]);
        (r.data as Message[]).filter((m) => !m.isRead).forEach((m) => {
          api.patch(`/messages/${m._id}/read`).catch(() => { });
        });
      }).catch(() => { });
  };

  useEffect(() => {
    if (!activeEvent || !auth.participantId) return;
    loadInbox();
    api.get(`/participants?eventId=${activeEvent._id}`).then((r) => setParticipants(r.data as Participant[])).catch(() => { });
  }, [activeEvent, auth.participantId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setSuccess(''); setLoading(true);
    try {
      await api.post('/messages', { fromParticipantId: auth.participantId, toParticipantId: toId, content, eventId: activeEvent?._id });
      setSuccess('Mensagem enviada com sucesso! 🎉');
      setContent(''); setToId('');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError((err as AxiosError<{ message: string }>).response?.data?.message ?? 'Erro ao enviar mensagem');
    } finally { setLoading(false); }
  };

  if (!auth.isAuthenticated || auth.type !== 'participant') {
    return (
      <div>
        <PageHeader icon="✉️" title="Mensagens" subtitle="Apenas participantes podem acessar" />
        <Card className="p-8 text-center">
          <EmptyState icon="🔒" title="Acesso restrito" subtitle="Faça login como participante para ver suas mensagens" />
        </Card>
      </div>
    );
  }

  const others = participants.filter((p) => p._id !== auth.participantId);
  const systemMessages = inbox.filter((m) => m.fromCodename === SYSTEM_CODENAME);
  const realMessages = inbox.filter((m) => m.fromCodename !== SYSTEM_CODENAME);

  return (
    <div>
      <PageHeader icon="✉️" title="Mensagens" subtitle="Comunicação anônima entre participantes" />

      {/* Notification from sorteio */}
      {systemMessages.length > 0 && (
        <div className="mb-5 rounded-2xl p-4 text-white flex items-start gap-3" style={{ background: 'linear-gradient(135deg,#7c3aed,#5b21b6)' }}>
          <span className="text-2xl">🎯</span>
          <div>
            {systemMessages.map((m) => <p key={m._id} className="text-sm font-medium leading-relaxed">{m.content}</p>)}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        <button
          onClick={() => setTab('inbox')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-all"
          style={tab === 'inbox' ? { background: 'linear-gradient(135deg,#dc2626,#b91c1c)', color: 'white', boxShadow: '0 4px 14px rgba(185,28,28,.25)' } : { background: 'white', color: '#6b7280', border: '2px solid #f3f4f6' }}
        >
          📥 Caixa de Entrada
          {unread > 0 && (
            <span className="bg-amber-400 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">{unread}</span>
          )}
        </button>
        <button
          onClick={() => setTab('compose')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-all"
          style={tab === 'compose' ? { background: 'linear-gradient(135deg,#dc2626,#b91c1c)', color: 'white', boxShadow: '0 4px 14px rgba(185,28,28,.25)' } : { background: 'white', color: '#6b7280', border: '2px solid #f3f4f6' }}
        >
          ✍️ Escrever
        </button>
      </div>

      {tab === 'inbox' ? (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-700">
              {realMessages.length} mensagen{realMessages.length !== 1 ? 's' : ''}
              {unread > 0 && <span className="ml-2 text-xs bg-red-100 text-red-600 font-bold px-2 py-0.5 rounded-full">{unread} nova{unread !== 1 ? 's' : ''}</span>}
            </h3>
            <button onClick={loadInbox} className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer transition-colors flex items-center gap-1">🔄 Atualizar</button>
          </div>
          {realMessages.length === 0 ? (
            <EmptyState icon="💌" title="Nenhuma mensagem ainda" subtitle="Quando alguém te enviar uma mensagem, ela aparecerá aqui" />
          ) : (
            <div className="space-y-3">
              {realMessages.map((m) => (
                <div key={m._id}
                  className={`rounded-xl p-4 border transition-all ${m.isRead ? 'bg-white border-gray-100' : 'bg-blue-50 border-blue-200'}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-sm shrink-0">🎭</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-xs font-bold bg-purple-100 text-purple-700 px-2.5 py-0.5 rounded-full">{m.fromCodename}</span>
                        {!m.isRead && <span className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full font-semibold">Nova</span>}
                      </div>
                      <p className="text-sm text-gray-700 leading-relaxed">{m.content}</p>
                      <p className="text-xs text-gray-400 mt-2">{new Date(m.createdAt).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </Card>
      ) : (
        <Card className="p-6">
          <h3 className="font-bold text-gray-700 mb-5 flex items-center gap-2">
            <span className="text-lg">📨</span> Nova Mensagem
          </h3>
          <div className="bg-purple-50 border border-purple-200 rounded-xl px-4 py-3 mb-5 flex items-start gap-2">
            <span>🔒</span>
            <p className="text-sm text-purple-700">
              Sua mensagem será <strong>anônima</strong>. O destinatário verá apenas o seu codinome <strong>"{auth.codename}"</strong>.
            </p>
          </div>
          {error && <Alert type="error" message={error} />}
          {success && <Alert type="success" message={success} />}
          <form onSubmit={handleSend} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Para</label>
              <select
                value={toId}
                onChange={(e) => setToId(e.target.value)}
                required
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-400 transition-colors"
              >
                <option value="">Selecione o destinatário...</option>
                {others.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Mensagem</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                rows={4}
                placeholder="Escreva sua mensagem secreta aqui... 🤫"
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-400 transition-colors resize-none"
              />
            </div>
            <Btn type="submit" disabled={loading}>
              {loading ? '⏳ Enviando...' : '📨 Enviar Mensagem'}
            </Btn>
          </form>
        </Card>
      )}
    </div>
  );
}
