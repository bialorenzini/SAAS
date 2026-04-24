import mongoose, { Document } from 'mongoose';

export interface IEvent extends Document {
  name: string;
  year: number;
  status: 'open' | 'drawn' | 'closed';
  sponsorPassword: string;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new mongoose.Schema<IEvent>(
  {
    name: { type: String, required: true },
    year: { type: Number, required: true },
    status: { type: String, enum: ['open', 'drawn', 'closed'], default: 'open' },
    sponsorPassword: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IEvent>('Event', eventSchema);
