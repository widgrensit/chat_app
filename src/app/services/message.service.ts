import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { Message } from '../models/message.model';

@Injectable({ providedIn: 'root' })
export class MessageService {
  private messages: Record<string, Message[]> = {};
  private chats$ = new Subject<Message>();

  messageQueue() {
    return this.chats$.asObservable();
  }

  push(message: Message) {
    if (!this.messages[message.chat_id]) {
      this.messages[message.chat_id] = [];
    }
    this.messages[message.chat_id].push(message);
    this.chats$.next(message);
  }

  fetch(chatId: string): Message[] {
    return this.messages[chatId] ?? [];
  }
}
