import mongoose, { Document } from 'mongoose';

export interface IParticipant extends Document {
  name: string;
  ramal: string;
  codename: string;
  eventId: mongoose.Types.ObjectId;
  drawnParticipantId: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const participantSchema = new mongoose.Schema<IParticipant>(
  {
    name: { type: String, required: true },
    ramal: { type: String, required: true },
    codename: { type: String, required: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    drawnParticipantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Participant', default: null },
  },
  { timestamps: true }
);

export default mongoose.model<IParticipant>('Participant', participantSchema);
