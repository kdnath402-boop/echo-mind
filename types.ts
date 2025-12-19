
export type ReminderType = 'voice' | 'text';

export interface Reminder {
  id: string;
  text: string;
  scheduledTime: number; // timestamp
  type: ReminderType;
  status: 'pending' | 'completed' | 'dismissed';
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
