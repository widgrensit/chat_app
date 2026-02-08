import { User } from './user.model';

export interface Message {
  id?: string;
  sender?: string;
  from_user?: User;
  timestamp?: string;
  payload?: any;
  chat_id: string;
  type?: string;
  action?: string;
  attachment?: File;
}
