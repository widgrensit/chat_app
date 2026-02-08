import { Component, Input, OnInit, inject } from '@angular/core';
import {
  IonContent, IonList, IonListHeader, IonLabel, IonItem, IonAvatar,
  IonIcon, IonButton, IonSpinner, ModalController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { checkmarkCircle, squareOutline } from 'ionicons/icons';
import { UserService } from '../../../services/user.service';
import { ChatService } from '../../../services/chat.service';
import { User } from '../../../models/user.model';
import { Chat } from '../../../models/chat.model';
import { AvatarComponent } from '../../../components/avatar/avatar.component';

@Component({
  selector: 'app-invite-modal',
  standalone: true,
  imports: [
    IonContent, IonList, IonListHeader, IonLabel, IonItem, IonAvatar,
    IonIcon, IonButton, IonSpinner, AvatarComponent,
  ],
  template: `
    <ion-content class="ion-padding">
      <ion-list-header lines="full">
        <ion-label>Invite friends</ion-label>
      </ion-list-header>
      @if (loading) {
        <ion-spinner></ion-spinner>
      }
      <ion-list>
        @for (user of users; track user.id) {
          <ion-item (click)="toggleUser(user)" button>
            <ion-avatar slot="start">
              <app-avatar [email]="user.email ?? ''" [name]="user.username" [size]="40"></app-avatar>
              @if (user.checked) {
                <ion-icon name="checkmark-circle" class="green"></ion-icon>
              } @else {
                <ion-icon name="square-outline"></ion-icon>
              }
            </ion-avatar>
            <ion-label><h3>{{ user.username }}</h3></ion-label>
          </ion-item>
        }
        <ion-item>
          <ion-button (click)="createChat()">Invite</ion-button>
        </ion-item>
      </ion-list>
    </ion-content>
  `,
  styles: [`
    ion-avatar {
      position: relative;
    }
    ion-avatar ion-icon {
      position: absolute;
      bottom: -5px;
      right: -5px;
    }
    ion-avatar ion-icon.green { color: green; }
  `],
})
export class InviteModalComponent implements OnInit {
  @Input() chat!: Chat;

  private modalCtrl = inject(ModalController);
  private userService = inject(UserService);
  private chatService = inject(ChatService);

  users: User[] = [];
  loading = true;

  constructor() {
    addIcons({ checkmarkCircle, squareOutline });
  }

  ngOnInit() {
    const participantIds = (this.chat.participants ?? []).map((p) => p.id);

    this.userService.fetchUsers().subscribe((users) => {
      this.users = users
        .filter((u) => !participantIds.includes(u.id!))
        .map((u) => ({ ...u, checked: false }));
      this.loading = false;
    });
  }

  toggleUser(user: User) {
    user.checked = !user.checked;
  }

  createChat() {
    const selected = this.users.filter((u) => u.checked);
    const allParticipants = [...selected.map((u) => ({ id: u.id! })), ...(this.chat.participants ?? [])];

    const newChat: Chat = {
      name: 'Groupchat',
      type: 'groupchat',
      description: 'Groupchat',
      participants: allParticipants,
    };

    this.chatService.createChat(newChat).subscribe((created) => {
      this.chatService.getChat(created).subscribe((chatData) => {
        this.modalCtrl.dismiss(chatData);
      });
    });
  }
}
