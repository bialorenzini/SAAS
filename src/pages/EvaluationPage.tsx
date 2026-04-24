import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../api/client';
import type { Evaluation } from '../types/index';
import type { AxiosError } from 'axios';
import Card, { Btn, Alert, EmptyState, PageHeader } from '../components/Card';

const STAR_LABELS = ['', '😞 Péssimo', '😐 Ruim', '🙂 Regular', '😊 Bom', '🤩 Excelente'];
const STAR_COLORS = ['', 'text-red-400', 'text-orange-400', 'text-amber-400', 'text-lime-500', 'text-emerald-500'];

export default function EvaluationPage() {
  const { auth, activeEvent } = useApp();
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [allEvals, setAllEvals] = useState<Evaluation[]>([]);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [suggestions, setSuggestions] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const load = () => {
    if (!activeEvent) return;
    if (auth.type === 'participant' && auth.participantId) {
      api.get(`/evaluations/${auth.participantId}?eventId=${activeEvent._id}`)
        .then((r) => { setEvaluation(r.data as Evaluation); setRating((r.data as Evaluation).rating); setSuggestions((r.data as Evaluation).suggestions ?? ''); })
        .catch(() => { });
    }
    if (auth.type === 'sponsor') {
      api.get(`/evaluations?eventId=${activeEvent._id}&sponsorPassword=${auth.sponsorPassword}`)
        .then((r) => setAllEvals(r.data as Evaluation[]))
        .catch(() => { });
    }
  };

  useEffect(() => { load(); }, [activeEvent, auth]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setSuccess(''); setLoading(true);
    if (!rating) { setError('Selecione uma avaliação'); setLoading(false); return; }
    try {
      await api.post('/evaluations', { participantId: auth.participantId, participantName: auth.participantName, rating, suggestions, eventId: activeEvent?._id });
      setSuccess('Avaliação enviada! Obrigado pelo feedback 🎉');
      load();
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError((err as AxiosError<{ message: string }>).response?.data?.message ?? 'Erro ao enviar avaliação');
    } finally { setLoading(false); }
  };

  if (!auth.isAuthenticated) {
    return (
      <div>
        <PageHeader icon="⭐" title="Avaliação" subtitle="Sua opinião é importante!" />
        <Card className="p-8 text-center">
          <EmptyState icon="🔒" title="Acesso restrito" subtitle="Faça login para avaliar o evento" />
        </Card>
      </div>
    );
  }

  // Sponsor view
  if (auth.type === 'sponsor') {
    const avg = allEvals.length ? (allEvals.reduce((s, e) => s + e.rating, 0) / allEvals.length).toFixed(1) : null;
    const dist = [1, 2, 3, 4, 5].map((star) => ({ star, count: allEvals.filter((e) => e.rating === star).length }));

    return (
      <div>
        <PageHeader icon="⭐" title="Avaliações" subtitle={`${allEvals.length} avaliação${allEvals.length !== 1 ? 'ões' : ''} recebida${allEvals.length !== 1 ? 's' : ''}`} />

        {allEvals.length === 0 ? (
          <Card className="p-8"><EmptyState icon="⭐" title="Nenhuma avaliação ainda" subtitle="Participantes ainda não avaliaram o evento" /></Card>
        ) : (
          <>
            {/* Summary */}
            <div className="grid sm:grid-cols-2 gap-4 mb-6">
              <Card className="p-6 text-center">
                <div className="text-5xl font-black text-amber-500 mb-1">{avg}</div>
                <div className="flex justify-center gap-0.5 mb-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <span key={s} className={`text-xl ${parseFloat(avg ?? '0') >= s ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
                  ))}
                </div>
                <p className="text-sm text-gray-500">Média geral</p>
              </Card>
              <Card className="p-6">
                <div className="space-y-2">
                  {dist.reverse().map(({ star, count }) => (
                    <div key={star} className="flex items-center gap-2 text-sm">
                      <span className="text-amber-400 font-bold w-3">{star}</span>
                      <span className="text-amber-400 text-xs">★</span>
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-400 rounded-full transition-all" style={{ width: allEvals.length ? `${(count / allEvals.length) * 100}%` : '0%' }} />
                      </div>
                      <span className="text-gray-500 w-6 text-right">{count}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
            {/* Individual evaluations */}
            <Card className="p-5">
              <h3 className="font-bold text-gray-700 mb-4">Avaliações Individuais</h3>
              <div className="space-y-3">
                {allEvals.map((ev) => (
                  <div key={ev._id} className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-amber-200 text-amber-700 flex items-center justify-center text-sm font-bold shrink-0">
                        {ev.participantName.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-gray-800 text-sm">{ev.participantName}</span>
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <span key={s} className={`text-sm ${ev.rating >= s ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
                            ))}
                          </div>
                          <span className={`text-xs font-semibold ${STAR_COLORS[ev.rating]}`}>{STAR_LABELS[ev.rating]}</span>
                        </div>
                        {ev.suggestions && <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">{ev.suggestions}</p>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </>
        )}
      </div>
    );
  }

  // Participant view
  return (
    <div>
      <PageHeader icon="⭐" title="Avaliar Evento" subtitle="Sua opinião nos ajuda a melhorar!" />
      <Card className="p-6 max-w-lg mx-auto">
        {evaluation && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 mb-5 flex items-center gap-2">
            <span className="text-emerald-600">✅</span>
            <p className="text-sm text-emerald-700 font-medium">Você já avaliou este evento. Edite abaixo para atualizar.</p>
          </div>
        )}
        {error && <Alert type="error" message={error} />}
        {success && <Alert type="success" message={success} />}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="text-center">
            <label className="block text-sm font-semibold text-gray-700 mb-4">Como você avalia este evento?</label>
            <div className="flex justify-center gap-2 mb-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="text-4xl cursor-pointer transition-transform hover:scale-125 active:scale-110"
                >
                  <span className={`${(hoverRating || rating) >= star ? 'text-amber-400' : 'text-gray-200'} transition-colors`}>★</span>
                </button>
              ))}
            </div>
            {(hoverRating || rating) > 0 && (
              <p className={`text-sm font-semibold transition-all ${STAR_COLORS[hoverRating || rating]}`}>
                {STAR_LABELS[hoverRating || rating]}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Sugestões ou Comentários <span className="text-gray-400 font-normal">(opcional)</span></label>
            <textarea
              value={suggestions}
              onChange={(e) => setSuggestions(e.target.value)}
              rows={4}
              placeholder="O que você achou? Tem alguma sugestão para melhorar o próximo evento?"
              className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-400 transition-colors resize-none"
            />
          </div>
          <Btn type="submit" disabled={loading || !rating} size="lg" className="w-full">
            {loading ? '⏳ Enviando...' : '⭐ Enviar Avaliação'}
          </Btn>
        </form>
      </Card>
    </div>
  );
}
