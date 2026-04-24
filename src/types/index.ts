export interface SaasEvent {
  _id: string;
  name: string;
  year: number;
  status: 'open' | 'drawn' | 'closed';
  createdAt: string;
  updatedAt: string;
}

export interface Participant {
  _id: string;
  name: string;
  ramal: string;
  codename: string;
  eventId: string;
  drawnParticipantId?: string | null;
  createdAt: string;
}

export interface Message {
  _id: string;
  fromCodename: string;
  fromParticipantId: string;
  toParticipantId: string;
  content: string;
  isRead: boolean;
  eventId: string;
  createdAt: string;
}

export interface Announcement {
  _id: string;
  content: string;
  eventId: string;
  createdAt: string;
}

export interface GiftSuggestion {
  _id: string;
  participantId: string;
  participantName: string;
  items: string[];
  eventId: string;
}

export interface Stats {
  totalMessages: number;
  mostReceived: { name: string; count: number }[];
  mostSent: { name: string; codename: string; count: number }[];
  codenameList: { codename: string; name: string }[];
  whoDrawWho: { from: string; to: string }[];
}

export interface Evaluation {
  _id: string;
  participantId: string;
  participantName: string;
  rating: number;
  suggestions: string;
  eventId: string;
  createdAt: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  type: 'participant' | 'sponsor' | null;
  participantId?: string;
  participantName?: string;
  codename?: string;
  eventId?: string;
  sponsorPassword?: string;
}
