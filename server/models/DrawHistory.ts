import mongoose, { Document } from 'mongoose';

export interface IDrawHistory extends Document {
  fromParticipantName: string;
  toParticipantName: string;
  eventId: mongoose.Types.ObjectId;
  year: number;
  createdAt: Date;
  updatedAt: Date;
}

const drawHistorySchema = new mongoose.Schema<IDrawHistory>(
  {
    fromParticipantName: { type: String, required: true },
    toParticipantName: { type: String, required: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    year: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IDrawHistory>('DrawHistory', drawHistorySchema);
