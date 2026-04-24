import { Router } from 'express';
import type { Request, Response } from 'express';
import Evaluation from '../models/Evaluation.js';
import Participant from '../models/Participant.js';
import Event from '../models/Event.js';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const { eventId, sponsorPassword } = req.query as { eventId: string; sponsorPassword: string };
    const event = await Event.findById(eventId);
    if (!event || event.sponsorPassword !== sponsorPassword) {
      res.status(401).json({ message: 'Acesso não autorizado' }); return;
    }
    const evaluations = await Evaluation.find({ eventId }).sort({ createdAt: -1 });
    res.json(evaluations);
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { participantId, rating, suggestions, eventId } = req.body as {
      participantId: string; rating: number; suggestions: string; eventId: string;
    };

    const participant = await Participant.findById(participantId);
    if (!participant) { res.status(404).json({ message: 'Participante não encontrado' }); return; }

    const existing = await Evaluation.findOne({ participantId, eventId });
    if (existing) {
      existing.rating = rating;
      existing.suggestions = suggestions;
      await existing.save();
      res.json(existing);
      return;
    }

    const evaluation = new Evaluation({ participantId, participantName: participant.name, rating, suggestions, eventId });
    await evaluation.save();
    res.status(201).json(evaluation);
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router;
