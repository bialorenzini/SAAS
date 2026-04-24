import mongoose, { Document } from 'mongoose';

export interface IEvaluation extends Document {
  participantId: mongoose.Types.ObjectId;
  participantName: string;
  rating: number;
  suggestions: string;
  eventId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const evaluationSchema = new mongoose.Schema<IEvaluation>(
  {
    participantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Participant', required: true },
    participantName: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    suggestions: { type: String, default: '' },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IEvaluation>('Evaluation', evaluationSchema);
