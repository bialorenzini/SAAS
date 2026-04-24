import mongoose, { Document } from 'mongoose';

export interface IMessage extends Document {
  fromCodename: string;
  fromParticipantId: mongoose.Types.ObjectId;
  toParticipantId: mongoose.Types.ObjectId;
  content: string;
  isRead: boolean;
  eventId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new mongoose.Schema<IMessage>(
  {
    fromCodename: { type: String, required: true },
    fromParticipantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Participant', required: true },
    toParticipantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Participant', required: true },
    content: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IMessage>('Message', messageSchema);
