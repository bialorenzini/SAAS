import { Router } from 'express';
import type { Request, Response } from 'express';
import Event from '../models/Event.js';

const router = Router();

router.get('/active', async (_req: Request, res: Response) => {
  try {
    const event = await Event.findOne({ status: { $in: ['open', 'drawn'] } }).sort({ createdAt: -1 });
    res.json(event);
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.get('/', async (_req: Request, res: Response) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    res.json(events);
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, year, sponsorPassword } = req.body as { name: string; year: number; sponsorPassword: string };
    const activeEvent = await Event.findOne({ status: { $in: ['open', 'drawn'] } });
    if (activeEvent) {
      res.status(400).json({ message: 'Já existe um amigo secreto ativo' });
      return;
    }
    const event = new Event({ name, year, sponsorPassword });
    await event.save();
    res.status(201).json(event);
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.post('/:id/verify-sponsor', async (req: Request, res: Response) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) { res.status(404).json({ message: 'Evento não encontrado' }); return; }
    if (event.sponsorPassword !== (req.body as { password: string }).password) {
      res.status(401).json({ message: 'Senha incorreta' }); return;
    }
    res.json({ success: true });
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

router.patch('/:id/status', async (req: Request, res: Response) => {
  try {
    const { status, sponsorPassword } = req.body as { status: string; sponsorPassword: string };
    const event = await Event.findById(req.params.id);
    if (!event) { res.status(404).json({ message: 'Evento não encontrado' }); return; }
    if (event.sponsorPassword !== sponsorPassword) {
      res.status(401).json({ message: 'Senha incorreta' }); return;
    }
    event.status = status as 'open' | 'drawn' | 'closed';
    await event.save();
    res.json(event);
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router;
