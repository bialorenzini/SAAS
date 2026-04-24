import { Router } from 'express';
import type { Request, Response } from 'express';
import Message from '../models/Message.js';
import Participant from '../models/Participant.js';
import DrawHistory from '../models/DrawHistory.js';
import Event from '../models/Event.js';
import mongoose from 'mongoose';

const router = Router();

router.get('/:eventId', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event) { res.status(404).json({ message: 'Evento não encontrado' }); return; }

    const systemCodename = '🎁 Sistema';

    const totalMessages = await Message.countDocuments({ eventId, fromCodename: { $ne: systemCodename } });

    const eventObjectId = new mongoose.Types.ObjectId(eventId);

    const receivedAgg = await Message.aggregate([
      { $match: { eventId: eventObjectId, fromCodename: { $ne: systemCodename } } },
      { $group: { _id: '$toParticipantId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const sentAgg = await Message.aggregate([
      { $match: { eventId: eventObjectId, fromCodename: { $ne: systemCodename } } },
      { $group: { _id: '$fromParticipantId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const participants = await Participant.find({ eventId });
    const pMap = new Map(participants.map((p) => [p._id.toString(), p]));

    const mostReceived = receivedAgg.map((r) => ({
      name: pMap.get(r._id.toString())?.name ?? 'Desconhecido',
      count: r.count as number,
    }));

    const mostSent = sentAgg.map((s) => ({
      name: pMap.get(s._id.toString())?.name ?? 'Desconhecido',
      codename: pMap.get(s._id.toString())?.codename ?? '',
      count: s.count as number,
    }));

    const codenameList = participants.map((p) => ({ codename: p.codename, name: p.name }));

    const drawHistory = await DrawHistory.find({ eventId });
    const whoDrawWho = drawHistory.map((h) => ({ from: h.fromParticipantName, to: h.toParticipantName }));

    res.json({ totalMessages, mostReceived, mostSent, codenameList, whoDrawWho });
  } catch {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router;
