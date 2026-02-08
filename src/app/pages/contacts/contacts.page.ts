import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
  IonAvatar, IonLabel,
} from '@ionic/angular/standalone';
import { UserService } from '../../services/user.service';
import { ChatService } from '../../services/chat.service';
import { User } from '../../models/user.model';
import { Chat } from '../../models/chat.model';
import { AvatarComponent } from '../../components/avatar/avatar.component';

@Component({
  selector: 'app-contacts',
  standalone: true,
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
    IonAvatar, IonLabel, AvatarComponent,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Contacts</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content fullscreen>
      <ion-list>
        @for (contact of contacts; track contact.id) {
          <ion-item (click)="openChat(contact)" button>
            <ion-avatar slot="start">
              <app-avatar [email]="contact.email ?? ''" [name]="contact.username"></app-avatar>
            </ion-avatar>
            <ion-label>
              <h2>{{ contact.username }}</h2>
              <p>Last online: 10mins ago</p>
            </ion-label>
          </ion-item>
        }
      </ion-list>
    </ion-content>
  `,
})
export class ContactsPage implements OnInit {
  private userService = inject(UserService);
  private chatService = inject(ChatService);
  private router = inject(Router);

  contacts: User[] = [];

  ngOnInit() {
    this.userService.fetchUsers().subscribe((data) => (this.contacts = data));
  }

  openChat(user: User) {
    const newChat: Chat = {
      name: user.username,
      description: '-',
      type: '1to1',
      participants: [{ id: user.id! }],
    };
    this.chatService.createChat(newChat).subscribe((created) => {
      this.chatService.getChat(created).subscribe((chat) => {
        this.router.navigate(['/tabs/chats/messages', chat.id]);
      });
    });
  }
}
