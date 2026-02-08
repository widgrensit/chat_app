import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);

  fetchUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${environment.apiUrlClient}/user`);
  }

  signup(username: string, password: string, email: string, phoneNumber: string) {
    return this.http.post<any>(`${environment.apiUrl}/signup`, {
      username,
      password,
      email,
      phoneNumber,
    });
  }
}
