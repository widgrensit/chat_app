import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
  IonAvatar, IonLabel, IonBadge, ViewWillEnter,
} from '@ionic/angular/standalone';
import { ChatManagementService } from '../../services/chat-management.service';
import { AuthService } from '../../services/auth.service';
import { Chat } from '../../models/chat.model';
import { Participant } from '../../models/participant.model';
import { AvatarComponent } from '../../components/avatar/avatar.component';
import { JoinerPipe } from '../../pipes/joiner.pipe';

@Component({
  selector: 'app-chats',
  standalone: true,
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
    IonAvatar, IonLabel, IonBadge, AvatarComponent, JoinerPipe,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Chats</ion-title>
      </ion-toolbar>
    </ion-header>

    @if (chats.length === 0 && !loading) {
      <ion-content class="ion-padding">
        <div class="empty-state">
          <img src="/assets/empty.png" />
          <h2>aargh! No active chats.</h2>
          <p>You don't have any active <b>chats</b>. Go say ahoy to a fellow <i>matey</i>.</p>
        </div>
      </ion-content>
    } @else {
      <ion-content fullscreen>
        <ion-list>
          @for (chat of chats; track chat.id) {
            @let others = otherParticipants(chat);
            <ion-item (click)="openChat(chat)" button>
              <ion-avatar slot="start">
                @if (others.length === 1) {
                  <app-avatar
                    [email]="others[0].email ?? ''"
                    [name]="others[0].username ?? ''"
                    [size]="45">
                  </app-avatar>
                } @else {
                  <app-avatar name="Group Chat" [size]="45"></app-avatar>
                }
                @if (others.length > 1) {
                  <ion-badge color="primary">{{ others.length }}</ion-badge>
                }
              </ion-avatar>
              <ion-label>
                @if (others.length === 1) {
                  <h2>{{ others[0].username }}</h2>
                  <p>Chat with {{ others[0].username }}</p>
                } @else {
                  <h2>{{ chat.name }}</h2>
                  <p>{{ others | joiner }}</p>
                }
              </ion-label>
            </ion-item>
          }
        </ion-list>
      </ion-content>
    }
  `,
  styles: [`
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      text-align: center;
    }
    .empty-state img { max-width: 200px; margin-bottom: 16px; }
    ion-avatar {
      position: relative;
    }
    ion-avatar ion-badge {
      position: absolute;
      bottom: 0;
      left: 45px;
      border-radius: 20px;
      padding: 5px;
    }
  `],
})
export class ChatsPage implements ViewWillEnter {
  private chatManagement = inject(ChatManagementService);
  private auth = inject(AuthService);
  private router = inject(Router);

  chats: Chat[] = [];
  loading = true;

  ionViewWillEnter() {
    this.chatManagement.getChats().subscribe((data) => {
      this.loading = false;
      this.chats = data;
    });
  }

  otherParticipants(chat: Chat): Participant[] {
    const myId = this.auth.currentUserValue?.id;
    return (chat.participants ?? []).filter((p) => p.id !== myId);
  }

  openChat(chat: Chat) {
    this.router.navigate(['/tabs/chats/messages', chat.id]);
  }
}
