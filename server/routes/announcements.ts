import { Router } from 'express';
import type { Request, Response } from 'express';
import Announcement from '../models/Announcement.js';
import Event from '../models/Event.js';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.query as { eventId: string };
    const announcements = await Announcement.find({ eventId }).sort({ createdAt: -1 });
    res.json(announcements);
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { content, eventId, sponsorPassword } = req.body as {
      content: string; eventId: string; sponsorPassword: string;
    };

    const event = await Event.findById(eventId);
    if (!event) { res.status(404).json({ message: 'Evento não encontrado' }); return; }
    if (event.sponsorPassword !== sponsorPassword) {
      res.status(401).json({ message: 'Senha incorreta' }); return;
    }

    const announcement = new Announcement({ content, eventId });
    await announcement.save();
    res.status(201).json(announcement);
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { sponsorPassword } = req.body as { sponsorPassword: string };
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) { res.status(404).json({ message: 'Aviso não encontrado' }); return; }

    const event = await Event.findById(announcement.eventId);
    if (!event || event.sponsorPassword !== sponsorPassword) {
      res.status(401).json({ message: 'Senha incorreta' }); return;
    }

    await announcement.deleteOne();
    res.json({ success: true });
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router;
