import { Router } from 'express';
import type { Request, Response } from 'express';
import Participant from '../models/Participant.js';
import Event from '../models/Event.js';
import DrawHistory from '../models/DrawHistory.js';
import Message from '../models/Message.js';

const router = Router();

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Assignment = { from: string; to: string };

function assignWithConstraints(
  participants: { id: string; name: string }[],
  avoid: Set<string>
): Assignment[] | null {
  const shuffled = shuffle(participants);
  const n = shuffled.length;
  const result: number[] = new Array(n).fill(-1);
  const used = new Set<number>();

  function backtrack(i: number): boolean {
    if (i === n) return true;
    const options = shuffle(Array.from({ length: n }, (_, k) => k)).filter(
      (j) =>
        j !== i &&
        !used.has(j) &&
        !avoid.has(`${shuffled[i].name}|${shuffled[j].name}`)
    );
    for (const j of options) {
      result[i] = j;
      used.add(j);
      if (backtrack(i + 1)) return true;
      result[i] = -1;
      used.delete(j);
    }
    return false;
  }

  if (!backtrack(0)) return null;
  return shuffled.map((p, i) => ({ from: p.id, to: shuffled[result[i]].id }));
}

function simpleDerangement(participants: { id: string; name: string }[]): Assignment[] {
  const n = participants.length;
  let result = shuffle(participants);
  let attempts = 0;
  while (result.some((p, i) => p.id === participants[i].id) && attempts < 500) {
    result = shuffle(participants);
    attempts++;
  }
  if (result.every((p, i) => p.id !== participants[i].id)) {
    return participants.map((p, i) => ({ from: p.id, to: result[i].id }));
  }
  // Circular rotation as last resort
  return participants.map((p, i) => ({ from: p.id, to: participants[(i + 1) % n].id }));
}

router.post('/:eventId', async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;
    const { sponsorPassword } = req.body as { sponsorPassword: string };

    const event = await Event.findById(eventId);
    if (!event) { res.status(404).json({ message: 'Evento não encontrado' }); return; }
    if (event.sponsorPassword !== sponsorPassword) { res.status(401).json({ message: 'Senha incorreta' }); return; }
    if (event.status !== 'open') { res.status(400).json({ message: 'O sorteio só pode ser realizado quando o evento está aberto' }); return; }

    const participants = await Participant.find({ eventId });
    if (participants.length < 3) { res.status(400).json({ message: 'São necessários pelo menos 3 participantes para o sorteio' }); return; }

    const pastEvents = await Event.find({ status: 'closed', _id: { $ne: eventId } })
      .sort({ createdAt: -1 })
      .limit(4);

    const pastIds = pastEvents.map((e) => e._id);
    const historyPairs = await DrawHistory.find({ eventId: { $in: pastIds } });
    const avoid = new Set(historyPairs.map((h) => `${h.fromParticipantName}|${h.toParticipantName}`));

    const data = participants.map((p) => ({ id: p._id.toString(), name: p.name }));

    let assignments = assignWithConstraints(data, avoid);
    const warnings: string[] = [];

    if (!assignments) {
      warnings.push(
        'Não foi possível evitar todas as repetições dos últimos 4 amigos secretos. Sorteio realizado com possíveis repetições de pares anteriores.'
      );
      assignments = simpleDerangement(data);
    }

    // Save drawn participant to each participant record
    for (const a of assignments) {
      await Participant.findByIdAndUpdate(a.from, { drawnParticipantId: a.to });
    }

    // Save draw history
    const historyDocs = assignments.map((a) => {
      const fp = participants.find((p) => p._id.toString() === a.from)!;
      const tp = participants.find((p) => p._id.toString() === a.to)!;
      return { fromParticipantName: fp.name, toParticipantName: tp.name, eventId, year: event.year };
    });
    await DrawHistory.insertMany(historyDocs);

    // Send system notification to each participant
    for (const a of assignments) {
      const drawn = participants.find((p) => p._id.toString() === a.to)!;
      await Message.create({
        fromCodename: '🎁 Sistema',
        fromParticipantId: a.from,
        toParticipantId: a.from,
        content: `🎉 Resultado do sorteio: Você tirou **${drawn.name}** (ramal: ${drawn.ramal}). Bom amigo secreto! 🎄`,
        isRead: false,
        eventId,
      });
    }

    event.status = 'drawn';
    await event.save();

    res.json({ message: 'Sorteio realizado com sucesso!', warnings, count: assignments.length });
  } catch (err) {
    console.error('Erro no sorteio:', err);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

export default router;
