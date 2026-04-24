import { Router } from 'express';
import type { Request, Response } from 'express';
import Participant from '../models/Participant.js';
import Event from '../models/Event.js';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.query as { eventId: string };
    const participants = await Participant.find({ eventId }).sort({ name: 1 });
    res.json(participants);
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, ramal, codename, eventId } = req.body as {
      name: string; ramal: string; codename: string; eventId: string;
    };

    const count = await Participant.countDocuments({ eventId });
    if (count >= 60) {
      res.status(400).json({ message: 'Número máximo de participantes (60) atingido' });
      return;
    }

    const event = await Event.findById(eventId);
    if (!event || event.status !== 'open') {
      res.status(400).json({ message: 'Evento não encontrado ou não está aberto para inscrições' });
      return;
    }

    const existingName = await Participant.findOne({ name, eventId });
    if (existingName) {
      res.status(400).json({ message: 'Já existe um participante com este nome' });
      return;
    }

    const existingCodename = await Participant.findOne({ codename, eventId });
    if (existingCodename) {
      res.status(400).json({ message: 'Este codinome já está em uso' });
      return;
    }

    const participant = new Participant({ name, ramal, codename, eventId });
    await participant.save();
    res.status(201).json(participant);
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { name, codename, eventId } = req.body as { name: string; codename: string; eventId: string };
    const participant = await Participant.findOne({ name, codename, eventId });
    if (!participant) {
      res.status(401).json({ message: 'Nome ou codinome incorretos' });
      return;
    }

    let drawnParticipant = null;
    if (participant.drawnParticipantId) {
      drawnParticipant = await Participant.findById(participant.drawnParticipantId).select('name ramal');
    }

    res.json({ participant, drawnParticipant });
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router;
