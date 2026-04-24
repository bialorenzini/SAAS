import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import ParticipantsPage from './pages/ParticipantsPage';
import MessagesPage from './pages/MessagesPage';
import DrawPage from './pages/DrawPage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import GiftSuggestionsPage from './pages/GiftSuggestionsPage';
import StatsPage from './pages/StatsPage';
import EvaluationPage from './pages/EvaluationPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/participantes" element={<ParticipantsPage />} />
            <Route path="/mensagens" element={<MessagesPage />} />
            <Route path="/sorteio" element={<DrawPage />} />
            <Route path="/avisos" element={<AnnouncementsPage />} />
            <Route path="/sugestoes" element={<GiftSuggestionsPage />} />
            <Route path="/estatisticas" element={<StatsPage />} />
            <Route path="/avaliacao" element={<EvaluationPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}
