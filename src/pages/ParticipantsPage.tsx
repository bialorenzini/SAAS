import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../api/client';
import type { Participant } from '../types/index';
import type { AxiosError } from 'axios';
import Card, { Btn, Input, Alert, EmptyState, PageHeader } from '../components/Card';

const AVATAR_COLORS = ['bg-red-400', 'bg-emerald-400', 'bg-blue-400', 'bg-purple-400', 'bg-amber-400', 'bg-pink-400', 'bg-teal-400', 'bg-orange-400'];

export default function ParticipantsPage() {
  const { activeEvent, auth } = useApp();
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [form, setForm] = useState({ name: '', ramal: '', codename: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const load = () => {
    if (!activeEvent) return;
    api.get(`/participants?eventId=${activeEvent._id}`).then((r) => setParticipants(r.data as Participant[])).catch(() => { });
  };

  useEffect(() => { load(); }, [activeEvent]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setSuccess(''); setLoading(true);
    try {
      await api.post('/participants', { ...form, eventId: activeEvent?._id });
      setSuccess(`"${form.name}" cadastrado com sucesso! 🎉`);
      setForm({ name: '', ramal: '', codename: '' });
      load();
    } catch (err) {
      setError((err as AxiosError<{ message: string }>).response?.data?.message ?? 'Erro ao cadastrar');
    } finally { setLoading(false); }
  };

  const filtered = participants.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.ramal.includes(search)
  );

  const pct = Math.round((participants.length / 60) * 100);

  return (
    <div>
      <PageHeader icon="👥" title="Participantes" subtitle={`${participants.length} de 60 vagas preenchidas`} />

      {activeEvent?.status === 'open' && (
        <Card className="p-6 mb-6">
          <h2 className="font-bold text-gray-800 mb-5 flex items-center gap-2">
            <span className="text-lg">✍️</span> Cadastrar Novo Participante
          </h2>
          {error && <Alert type="error" message={error} />}
          {success && <Alert type="success" message={success} />}
          <form onSubmit={handleRegister} className="grid sm:grid-cols-3 gap-4">
            <Input label="Nome Completo" type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Ex: Maria Silva" required />
            <Input label="Ramal" type="text" value={form.ramal} onChange={(e) => setForm((f) => ({ ...f, ramal: e.target.value }))} placeholder="Ex: 1234" required />
            <Input label="🎭 Codinome Secreto" type="text" value={form.codename} onChange={(e) => setForm((f) => ({ ...f, codename: e.target.value }))} placeholder="Ex: Papai Noel" required />
            <div className="sm:col-span-3 pt-1">
              <Btn type="submit" disabled={loading}>
                {loading ? '⏳ Cadastrando...' : '+ Adicionar Participante'}
              </Btn>
            </div>
          </form>
        </Card>
      )}

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h2 className="font-bold text-gray-800 flex items-center gap-2">
            <span>🎄</span> Lista de Participantes
            <span className="text-xs font-semibold bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
              {participants.length}/60
            </span>
          </h2>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔍 Buscar nome ou ramal..."
            className="border-2 border-gray-200 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:border-red-400 w-48"
          />
        </div>

        {/* Progress bar */}
        <div className="mb-5">
          <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${pct}%`, background: pct >= 90 ? 'linear-gradient(90deg,#dc2626,#b91c1c)' : 'linear-gradient(90deg,#16a34a,#15803d)' }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-1">{pct}% das vagas preenchidas</p>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon="🎅" title="Nenhum participante encontrado" subtitle={search ? 'Tente outro termo de busca' : 'Seja o primeiro a se cadastrar!'} />
        ) : (
          <div className="grid gap-2">
            {filtered.map((p, i) => (
              <div key={p._id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}>
                  {p.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm truncate">{p.name}</p>
                  <p className="text-xs text-gray-400">📞 Ramal {p.ramal}</p>
                </div>
                {auth.isAuthenticated && (
                  <span className="text-xs bg-purple-100 text-purple-600 font-semibold px-2.5 py-1 rounded-full shrink-0">
                    🎭 {p.codename}
                  </span>
                )}
                <span className="text-xs text-gray-300 shrink-0 hidden sm:block">#{i + 1}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
