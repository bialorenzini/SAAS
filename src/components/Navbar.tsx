import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const navIcons: Record<string, string> = {
  '/': '🏠',
  '/participantes': '👥',
  '/mensagens': '✉️',
  '/avisos': '📢',
  '/sugestoes': '🎀',
  '/sorteio': '🎯',
  '/estatisticas': '📊',
  '/avaliacao': '⭐',
};

export default function Navbar() {
  const { auth, logout, unreadCount, activeEvent } = useApp();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const navLinks = [
    { path: '/', label: 'Início', always: true },
    { path: '/participantes', label: 'Participantes', always: true },
    { path: '/mensagens', label: 'Mensagens', always: false, requiresAuth: true },
    { path: '/avisos', label: 'Avisos', always: false, requiresAuth: true },
    { path: '/sugestoes', label: 'Presentes', always: false, requiresAuth: true },
    { path: '/sorteio', label: 'Sorteio', always: false, requiresSponsor: true },
    { path: '/estatisticas', label: 'Estatísticas', always: false, requiresClosed: true },
    { path: '/avaliacao', label: 'Avaliação', always: false, requiresParticipantClosed: true },
  ];

  const visibleLinks = navLinks.filter((link) => {
    if (link.always) return true;
    if (link.requiresAuth && auth.isAuthenticated) return true;
    if (link.requiresSponsor && auth.isAuthenticated && auth.type === 'sponsor') return true;
    if (link.requiresClosed && activeEvent?.status === 'closed' && auth.isAuthenticated) return true;
    if (link.requiresParticipantClosed && auth.isAuthenticated && auth.type === 'participant' && activeEvent?.status === 'closed') return true;
    return false;
  });

  return (
    <nav style={{ background: 'linear-gradient(90deg, #b91c1c 0%, #991b1b 60%, #166534 100%)' }} className="text-white shadow-2xl relative overflow-hidden">
      {/* Decorative stripe */}
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,.3) 10px, rgba(255,255,255,.3) 20px)' }} />
      <div className="relative max-w-5xl mx-auto px-4">
        {/* Brand row */}
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <span className="text-3xl transition-transform group-hover:scale-110 inline-block">🎁</span>
            <div>
              <span className="font-black text-xl tracking-wide">SAAS</span>
              <div className="text-red-200 text-xs leading-none hidden sm:block">Amigo Secreto</div>
            </div>
            {activeEvent && (
              <span className="hidden md:inline-flex items-center gap-1 ml-2 bg-white/20 rounded-full px-3 py-0.5 text-xs backdrop-blur-sm">
                🎄 {activeEvent.name}
              </span>
            )}
          </Link>

          {auth.isAuthenticated && (
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2 bg-white/15 rounded-full px-3 py-1.5 backdrop-blur-sm">
                <span className="text-sm">{auth.type === 'sponsor' ? '👑' : '🎅'}</span>
                <span className="text-sm font-medium">{auth.type === 'sponsor' ? 'Patrocinador' : auth.participantName}</span>
              </div>
              <button
                onClick={logout}
                className="text-xs bg-white/10 hover:bg-white/25 border border-white/20 px-3 py-1.5 rounded-full transition-colors cursor-pointer"
              >
                Sair
              </button>
            </div>
          )}
        </div>

        {/* Nav links row */}
        <div className="flex items-center gap-1 pb-2 overflow-x-auto">
          {visibleLinks.map((link) => {
            const isMsgs = link.path === '/mensagens';
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                  isActive(link.path)
                    ? 'bg-white text-red-700 shadow-md shadow-black/20'
                    : 'text-red-100 hover:bg-white/20 hover:text-white'
                }`}
              >
                <span>{navIcons[link.path]}</span>
                <span>{link.label}</span>
                {isMsgs && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 text-amber-900 rounded-full text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
