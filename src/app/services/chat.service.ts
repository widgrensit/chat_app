import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { Observable } from 'rxjs';
import { retry, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Chat } from '../models/chat.model';
import { Message } from '../models/message.model';
import { User } from '../models/user.model';
import { MessageService } from './message.service';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private http = inject(HttpClient);
  private messageService = inject(MessageService);

  private socket$?: WebSocketSubject<any>;

  connect(userId: string, deviceId: string): void {
    if (this.socket$ && !this.socket$.closed) return;

    const url = `${environment.wsEndpoint}/device/${deviceId}/user/${userId}/ws`;
    this.socket$ = webSocket({
      url,
      openObserver: { next: () => console.log('WebSocket connected') },
      closeObserver: {
        next: () => {
          console.log('WebSocket closed');
          this.socket$ = undefined;
        },
      },
    });

    this.socket$
      .pipe(retry({ delay: environment.reconnectInterval }))
      .subscribe((data) => this.messageService.push(data as Message));
  }

  close(): void {
    this.socket$?.complete();
  }

  createChat(chat: Chat): Observable<Chat> {
    return this.http
      .post<{ id: string }>(`${environment.apiUrlClient}/chat`, chat)
      .pipe(map((res) => ({ id: res.id }) as Chat));
  }

  getChat(chat: Chat): Observable<Chat> {
    return this.http.get<Chat>(`${environment.apiUrlClient}/chat/${chat.id}`);
  }

  sendMessage(msg: Message): Observable<{ id: string }> {
    return this.http.post<{ id: string }>(`${environment.apiUrlClient}/message`, msg);
  }

  sendAttachments(msg: Message, attachments: File[]): Observable<any> {
    const formData = new FormData();
    for (const file of attachments) {
      formData.append(file.name, file);
    }
    for (const [key, value] of Object.entries(msg)) {
      if (value !== undefined && value !== null) {
        formData.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
      }
    }
    return this.http.post<any>(`${environment.apiUrlClient}/message`, formData);
  }

  getArchive(chat: Chat): Observable<Message[]> {
    return this.http.get<Message[]>(`${environment.apiUrlClient}/chat/${chat.id}/message`);
  }

  addParticipant(chatId: string, user: User): Observable<any> {
    return this.http.post<any>(`${environment.apiUrlClient}/chat/${chatId}/participant`, {
      id: user.id,
    });
  }
}
