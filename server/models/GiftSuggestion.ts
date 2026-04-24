import mongoose, { Document } from 'mongoose';

export interface IGiftSuggestion extends Document {
  participantId: mongoose.Types.ObjectId;
  participantName: string;
  items: string[];
  eventId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const giftSuggestionSchema = new mongoose.Schema<IGiftSuggestion>(
  {
    participantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Participant', required: true },
    participantName: { type: String, required: true },
    items: [{ type: String }],
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IGiftSuggestion>('GiftSuggestion', giftSuggestionSchema);
