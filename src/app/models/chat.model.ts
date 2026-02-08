import { Participant } from './participant.model';

export interface Chat {
  id?: string;
  name?: string;
  description?: string;
  type?: string;
  participants?: Participant[];
}
