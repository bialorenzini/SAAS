import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../api/client';
import type { GiftSuggestion } from '../types/index';
import type { AxiosError } from 'axios';
import Card, { Btn, Alert, EmptyState, PageHeader } from '../components/Card';

export default function GiftSuggestionsPage() {
  const { auth, activeEvent } = useApp();
  const [suggestion, setSuggestion] = useState<GiftSuggestion | null>(null);
  const [allSuggestions, setAllSuggestions] = useState<GiftSuggestion[]>([]);
  const [items, setItems] = useState<string[]>(['']);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const load = () => {
    if (!activeEvent) return;
    if (auth.type === 'participant' && auth.participantId) {
      api.get(`/gift-suggestions/${auth.participantId}?eventId=${activeEvent._id}`)
        .then((r) => { setSuggestion(r.data as GiftSuggestion); setItems((r.data as GiftSuggestion).items.length ? (r.data as GiftSuggestion).items : ['']); })
        .catch(() => { setSuggestion(null); });
    }
    if (auth.type === 'sponsor') {
      api.get(`/gift-suggestions?eventId=${activeEvent._id}`)
        .then((r) => setAllSuggestions(r.data as GiftSuggestion[]))
        .catch(() => { });
    }
  };

  useEffect(() => { load(); }, [activeEvent, auth]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setSuccess(''); setLoading(true);
    const filtered = items.filter((i) => i.trim());
    if (!filtered.length) { setError('Adicione pelo menos uma sugestão'); setLoading(false); return; }
    try {
      await api.post('/gift-suggestions', { participantId: auth.participantId, participantName: auth.participantName, items: filtered, eventId: activeEvent?._id });
      setSuccess('Lista salva com sucesso! 🎀');
      load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError((err as AxiosError<{ message: string }>).response?.data?.message ?? 'Erro ao salvar');
    } finally { setLoading(false); }
  };

  const addItem = () => setItems((prev) => [...prev, '']);
  const updateItem = (i: number, val: string) => setItems((prev) => prev.map((v, idx) => idx === i ? val : v));
  const removeItem = (i: number) => setItems((prev) => prev.length === 1 ? [''] : prev.filter((_, idx) => idx !== i));

  if (!auth.isAuthenticated) {
    return (
      <div>
        <PageHeader icon="🎀" title="Lista de Presentes" subtitle="Sugestões de presentes" />
        <Card className="p-8 text-center">
          <EmptyState icon="🔒" title="Acesso restrito" subtitle="Faça login para gerenciar sua lista" />
        </Card>
      </div>
    );
  }

  if (auth.type === 'sponsor') {
    return (
      <div>
        <PageHeader icon="🎀" title="Listas de Presentes" subtitle={`${allSuggestions.length} participante${allSuggestions.length !== 1 ? 's' : ''} com listas`} />
        {allSuggestions.length === 0 ? (
          <Card className="p-8"><EmptyState icon="📦" title="Nenhuma lista ainda" subtitle="Participantes ainda não enviaram sugestões" /></Card>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {allSuggestions.map((s) => (
              <Card key={s._id} className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-sm">🎀</div>
                  <div>
                    <p className="font-bold text-gray-800 text-sm">{s.participantName}</p>
                    <p className="text-xs text-gray-400">{s.items.length} ite{s.items.length !== 1 ? 'ns' : 'm'}</p>
                  </div>
                </div>
                <ul className="space-y-1.5">
                  {s.items.map((item, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
                      <span className="w-5 h-5 rounded-full bg-pink-100 text-pink-500 flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <PageHeader icon="🎀" title="Minha Lista de Presentes" subtitle="Ajude seu amigo secreto a escolher o presente perfeito!" />
      <Card className="p-6">
        {suggestion && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 mb-5 flex items-center gap-2">
            <span className="text-emerald-600">✅</span>
            <p className="text-sm text-emerald-700 font-medium">Você já tem uma lista salva. Edite abaixo para atualizar.</p>
          </div>
        )}
        {error && <Alert type="error" message={error} />}
        {success && <Alert type="success" message={success} />}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">🎁 Sugestões de Presentes</label>
            <p className="text-xs text-gray-400 mb-3">Adicione itens que você gostaria de ganhar. Seja específico (tamanho, cor, marca)!</p>
            <div className="space-y-2">
              {items.map((item, i) => (
                <div key={i} className="flex gap-2">
                  <div className="w-6 h-10 flex items-center justify-center text-xs text-gray-400 font-bold shrink-0">{i + 1}</div>
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => updateItem(i, e.target.value)}
                    placeholder={`Ex: ${['Livro de receitas', 'Fone de ouvido bluetooth', 'Chá aromático', 'Caneca personalizada', 'Kit de papelaria'][i % 5]}`}
                    className="flex-1 border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-400 transition-colors"
                  />
                  <button type="button" onClick={() => removeItem(i)}
                    className="w-9 h-10 text-gray-300 hover:text-red-400 flex items-center justify-center cursor-pointer transition-colors text-lg rounded-xl hover:bg-red-50"
                  >×</button>
                </div>
              ))}
            </div>
            <button type="button" onClick={addItem}
              className="mt-3 text-sm text-red-600 hover:text-red-700 font-semibold flex items-center gap-1.5 cursor-pointer transition-colors hover:gap-2"
            >
              <span className="w-5 h-5 rounded-full border-2 border-red-300 flex items-center justify-center text-xs font-bold">+</span>
              Adicionar item
            </button>
          </div>
          <Btn type="submit" disabled={loading} size="lg">
            {loading ? '⏳ Salvando...' : '💾 Salvar Lista'}
          </Btn>
        </form>
      </Card>
    </div>
  );
}
