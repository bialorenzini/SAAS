import mongoose, { Document } from 'mongoose';

export interface IAnnouncement extends Document {
  content: string;
  eventId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const announcementSchema = new mongoose.Schema<IAnnouncement>(
  {
    content: { type: String, required: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IAnnouncement>('Announcement', announcementSchema);
