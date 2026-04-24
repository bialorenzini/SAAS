import { Router } from 'express';
import type { Request, Response } from 'express';
import Message from '../models/Message.js';
import Participant from '../models/Participant.js';

const router = Router();

router.get('/:participantId', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.query as { eventId: string };
    const messages = await Message.find({
      toParticipantId: req.params.participantId,
      eventId,
    }).sort({ createdAt: -1 });
    res.json(messages);
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.get('/:participantId/unread', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.query as { eventId: string };
    const count = await Message.countDocuments({
      toParticipantId: req.params.participantId,
      eventId,
      isRead: false,
    });
    res.json({ count });
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { fromParticipantId, toParticipantId, content, eventId } = req.body as {
      fromParticipantId: string; toParticipantId: string; content: string; eventId: string;
    };

    const sender = await Participant.findById(fromParticipantId);
    if (!sender) { res.status(404).json({ message: 'Participante não encontrado' }); return; }

    const message = new Message({
      fromCodename: sender.codename,
      fromParticipantId,
      toParticipantId,
      content,
      eventId,
    });

    await message.save();
    res.status(201).json(message);
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.patch('/:id/read', async (req: Request, res: Response) => {
  try {
    await Message.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ success: true });
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.patch('/read-all/:participantId', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.body as { eventId: string };
    await Message.updateMany(
      { toParticipantId: req.params.participantId, eventId, isRead: false },
      { isRead: true }
    );
    res.json({ success: true });
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router;
