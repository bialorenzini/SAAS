import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../api/client';
import type { Announcement } from '../types/index';
import type { AxiosError } from 'axios';
import Card, { Btn, Alert, EmptyState, PageHeader } from '../components/Card';

export default function AnnouncementsPage() {
  const { auth, activeEvent } = useApp();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const load = () => {
    if (!activeEvent) return;
    api.get(`/announcements?eventId=${activeEvent._id}`).then((r) => setAnnouncements(r.data as Announcement[])).catch(() => { });
  };

  useEffect(() => { load(); }, [activeEvent]);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setSuccess(''); setLoading(true);
    try {
      await api.post('/announcements', { content, eventId: activeEvent?._id, sponsorPassword: auth.sponsorPassword });
      setSuccess('Aviso publicado! 📢');
      setContent('');
      load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError((err as AxiosError<{ message: string }>).response?.data?.message ?? 'Erro ao publicar');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir este aviso?')) return;
    try {
      await api.delete(`/announcements/${id}`, { data: { sponsorPassword: auth.sponsorPassword } });
      load();
    } catch { setError('Erro ao excluir aviso'); }
  };

  return (
    <div>
      <PageHeader icon="📢" title="Avisos" subtitle="Comunicados oficiais do evento" />

      {auth.type === 'sponsor' && (
        <Card className="p-6 mb-6">
          <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span>✍️</span> Publicar Novo Aviso
          </h2>
          {error && <Alert type="error" message={error} />}
          {success && <Alert type="success" message={success} />}
          <form onSubmit={handlePost} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Conteúdo do Aviso</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                required
                placeholder="Digite o aviso para todos os participantes..."
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-400 transition-colors resize-none"
              />
            </div>
            <Btn type="submit" disabled={loading}>
              {loading ? '⏳ Publicando...' : '📢 Publicar Aviso'}
            </Btn>
          </form>
        </Card>
      )}

      <Card className="p-6">
        <h2 className="font-bold text-gray-800 mb-5 flex items-center gap-2">
          <span>📋</span> Todos os Avisos
          <span className="text-xs font-semibold bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full">{announcements.length}</span>
        </h2>

        {announcements.length === 0 ? (
          <EmptyState icon="🔇" title="Nenhum aviso publicado" subtitle={auth.type === 'sponsor' ? 'Publique o primeiro aviso acima!' : 'Os comunicados aparecerão aqui'} />
        ) : (
          <div className="space-y-4">
            {announcements.map((a, i) => (
              <div key={a._id} className="relative group">
                <div className="border border-amber-200 rounded-2xl p-5" style={{ background: 'linear-gradient(to right, #fffbeb, #fff7ed)' }}>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm shrink-0" style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)', color: 'white' }}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-800 text-sm leading-relaxed">{a.content}</p>
                      <p className="text-xs text-amber-500 mt-2 font-medium flex items-center gap-1">
                        🕐 {new Date(a.createdAt).toLocaleString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    {auth.type === 'sponsor' && (
                      <button
                        onClick={() => handleDelete(a._id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-600 text-sm cursor-pointer shrink-0 w-7 h-7 rounded-lg hover:bg-red-50 flex items-center justify-center"
                        title="Excluir aviso"
                      >
                        🗑
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
