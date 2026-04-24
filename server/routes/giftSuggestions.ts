import { Router } from 'express';
import type { Request, Response } from 'express';
import GiftSuggestion from '../models/GiftSuggestion.js';
import Participant from '../models/Participant.js';

const router = Router();

router.get('/my/:participantId', async (req: Request, res: Response) => {
  try {
    const suggestion = await GiftSuggestion.findOne({ participantId: req.params.participantId });
    res.json(suggestion ?? { items: [] });
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.get('/for/:participantId', async (req: Request, res: Response) => {
  try {
    const suggestion = await GiftSuggestion.findOne({ participantId: req.params.participantId });
    res.json(suggestion ?? { items: [] });
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.get('/event/:eventId', async (req: Request, res: Response) => {
  try {
    const suggestions = await GiftSuggestion.find({ eventId: req.params.eventId });
    res.json(suggestions);
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { participantId, items, eventId } = req.body as {
      participantId: string; items: string[]; eventId: string;
    };

    const participant = await Participant.findById(participantId);
    if (!participant) { res.status(404).json({ message: 'Participante não encontrado' }); return; }

    let suggestion = await GiftSuggestion.findOne({ participantId, eventId });
    if (suggestion) {
      suggestion.items = items;
      await suggestion.save();
    } else {
      suggestion = new GiftSuggestion({ participantId, participantName: participant.name, items, eventId });
      await suggestion.save();
    }

    res.json(suggestion);
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router;
