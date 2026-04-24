import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import eventsRouter from './routes/events.js';
import participantsRouter from './routes/participants.js';
import messagesRouter from './routes/messages.js';
import announcementsRouter from './routes/announcements.js';
import giftSuggestionsRouter from './routes/giftSuggestions.js';
import drawRouter from './routes/draw.js';
import statsRouter from './routes/stats.js';
import evaluationsRouter from './routes/evaluations.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT ?? 3001;

connectDB().catch((err: Error) => {
  console.error('⚠️  Falha ao conectar ao MongoDB:', err.message);
  console.error('O servidor continuará rodando, mas as rotas retornarão erro 503 até a conexão ser restabelecida.');
});

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://localhost:4173'],
    credentials: true,
  })
);
app.use(express.json());

app.use('/api/events', eventsRouter);
app.use('/api/participants', participantsRouter);
app.use('/api/messages', messagesRouter);
app.use('/api/announcements', announcementsRouter);
app.use('/api/gift-suggestions', giftSuggestionsRouter);
app.use('/api/draw', drawRouter);
app.use('/api/stats', statsRouter);
app.use('/api/evaluations', evaluationsRouter);

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
