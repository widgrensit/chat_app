import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Chat } from '../models/chat.model';

@Injectable({ providedIn: 'root' })
export class ChatManagementService {
  private http = inject(HttpClient);

  getChats(): Observable<Chat[]> {
    return this.http.get<Chat[]>(`${environment.apiUrlClient}/chat`);
  }
}
