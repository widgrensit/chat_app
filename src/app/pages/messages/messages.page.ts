import { Component, OnInit, OnDestroy, ViewChild, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton,
  IonContent, IonIcon, IonInput, IonAvatar, ModalController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { personAddOutline, folderOutline, send, documentOutline } from 'ionicons/icons';
import { Subscription } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ChatService } from '../../services/chat.service';
import { MessageService } from '../../services/message.service';
import { AuthService } from '../../services/auth.service';
import { Chat } from '../../models/chat.model';
import { Message } from '../../models/message.model';
import { AvatarComponent } from '../../components/avatar/avatar.component';
import { InviteModalComponent } from './invite-modal/invite-modal.component';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [
    FormsModule,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton,
    IonContent, IonIcon, IonInput, IonAvatar, AvatarComponent,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/tabs/chats"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ title }}</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="openInviteModal()">
            <ion-icon name="person-add-outline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="chatbox">
        <div class="message-area">
          @for (message of messages; track message.id ?? $index) {
            <div class="message" [class]="getClasses(message)">
              @if (message.action === 'message') {
                <p>{{ message.payload }}</p>
              }
              @if (message.action === 'attachments' && message.payload?.mime?.indexOf('image/jpeg') !== -1) {
                <img [src]="baseUrl + '/' + message.payload.url" />
              }
              @if (message.action === 'attachments' && message.payload?.mime?.indexOf('image/jpeg') === -1) {
                <a [href]="baseUrl + '/' + message.payload.url">
                  <ion-icon name="document-outline"></ion-icon>
                </a>
              }
              @if (message.from_user) {
                <ion-avatar>
                  <app-avatar
                    [email]="message.from_user.email ?? ''"
                    [name]="message.from_user.username"
                    [size]="20">
                  </app-avatar>
                </ion-avatar>
              }
            </div>
          }
        </div>
      </div>

      @for (attachment of attachments; track $index) {
        <div><ion-icon name="document-outline"></ion-icon></div>
      }

      <div class="chatbox chatbox-bottom" slot="fixed">
        <div class="input-area">
          <form (submit)="sendMessage(); $event.preventDefault()">
            <input #messageAttachment type="file" accept="image/x-png,image/gif,image/jpeg"
                   (change)="attachFile($event)" style="display:none" />
            <p><ion-icon name="folder-outline" class="attachmentBtn" (click)="messageAttachment.click()"></ion-icon></p>
            <ion-input [disabled]="sending" type="text" [(ngModel)]="message" [ngModelOptions]="{standalone: true}" placeholder="Say something..."></ion-input>
            <button type="submit"><ion-icon name="send"></ion-icon></button>
          </form>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    .chatbox {
      bottom: 0;
      width: 100%;
      overflow-y: scroll;
      padding-bottom: 50px;
    }
    .message-area {
      max-height: 90%;
      height: 90%;
      overflow: auto;
      padding: 0 10px;
    }
    .message p {
      color: #8a898b;
      font-size: 13px;
      font-weight: bold;
      margin: 0;
      max-width: 95%;
      min-width: 55%;
      box-shadow: 0 1px 1px 0 rgba(0,0,0,0.1);
      padding: 10px 15px 10px 7px;
      margin: 5px 0;
      background: white;
    }
    .message img {
      max-width: 95%;
      border-radius: 8px;
      margin: 5px 0;
    }
    .message ion-avatar { height: 20px; width: 20px; margin-top: -15px; }
    .incoming {
      display: flex; flex-direction: column;
      justify-content: flex-start; align-items: flex-start;
    }
    .incoming p { color: white; border-radius: 0 11px 11px 11px; background: #B9C0E9; }
    .outgoing {
      display: flex; flex-direction: column;
      justify-content: flex-end; align-items: flex-end;
    }
    .outgoing p { color: #000; background: #f5f5f5; border-radius: 11px 11px 0 11px; }
    .event { text-align: center; }
    .event p { background: transparent !important; color: #999 !important; font-style: italic; }
    .chatbox-bottom { padding-bottom: 0; }
    .input-area {
      bottom: 1px; left: 10px; width: 100%; height: 50px; background: white;
    }
    .input-area form {
      display: flex; height: 100%;
    }
    .input-area ion-input {
      width: 82%; border: none; padding: 5px 10px;
      color: #8a898b; font-size: 14px; background: inherit;
    }
    .input-area .attachmentBtn { color: blue; padding: 2px; margin-left: 5px; cursor: pointer; }
    .input-area button {
      width: 10%; border: none; color: #336699; opacity: 0.9;
      display: flex; justify-content: center; align-items: center;
      cursor: pointer; background: inherit;
    }
    .input-area button ion-icon { font-size: 3rem; }
  `],
})
export class MessagesPage implements OnInit, OnDestroy {
  @ViewChild(IonContent) private chatArea!: IonContent;

  private route = inject(ActivatedRoute);
  private chatService = inject(ChatService);
  private messageService = inject(MessageService);
  private auth = inject(AuthService);
  private modalCtrl = inject(ModalController);

  currentChat!: Chat;
  title = '';
  message = '';
  messages: Message[] = [];
  sending = false;
  attachments: File[] = [];
  participants: any[] = [];
  baseUrl = environment.apiUrl;

  private msgSub?: Subscription;

  constructor() {
    addIcons({ personAddOutline, folderOutline, send, documentOutline });
  }

  ngOnInit() {
    const chatId = this.route.snapshot.paramMap.get('chatId')!;

    this.chatService.getChat({ id: chatId } as Chat).subscribe((chat) => {
      this.currentChat = chat;
      this.title = this.chatTitle(chat);
      this.participants = [...(chat.participants ?? [])];
      const currentUser = this.auth.currentUserValue;
      if (currentUser) this.participants.push(currentUser);

      this.chatService.getArchive(this.currentChat).subscribe((msgs) => {
        this.messages = msgs.map((msg) => {
          msg.from_user = this.participants.find((u) => u.id === msg.sender);
          msg.action = msg.payload?.mime ? 'attachments' : 'message';
          return msg;
        });
        setTimeout(() => this.chatArea?.scrollToBottom(300), 100);
      });
    });

    this.msgSub = this.messageService.messageQueue().subscribe((msg) => {
      if (this.currentChat && msg.chat_id === this.currentChat.id) {
        if (!this.messages.some((m) => m.id === msg.id)) {
          if (msg.type === 'event') {
            let eventMsg = msg.payload?.user?.username ?? '';
            if (msg.action === 'join') eventMsg += ' has joined the chat';
            else if (msg.action === 'leave') eventMsg += ' has left the chat';
            msg.payload = eventMsg;
          }
          msg.from_user = this.participants.find((u) => u.id === msg.sender);
          this.messages.push(msg);
          this.chatArea?.scrollToBottom(30);
        }
      }
    });
  }

  ngOnDestroy() {
    this.msgSub?.unsubscribe();
  }

  attachFile(e: Event) {
    const input = e.target as HTMLInputElement;
    if (!input.files?.length) return;
    this.attachments.push(input.files[0]);
  }

  sendMessage() {
    if (!this.message && this.attachments.length === 0) return;
    this.sending = true;
    const msg: Message = {
      chat_id: this.currentChat.id!,
      payload: this.message,
    };

    const done = () => {
      this.message = '';
      this.attachments = [];
      this.sending = false;
    };

    if (this.attachments.length > 0) {
      this.chatService.sendAttachments(msg, this.attachments).subscribe({ next: done, error: done });
    } else {
      this.chatService.sendMessage(msg).subscribe({ next: done, error: done });
    }
  }

  getClasses(message: Message): string {
    if (message.type === 'event') return 'event';
    if (this.auth.currentUserValue?.id === message.sender) return 'outgoing';
    return 'incoming';
  }

  async openInviteModal() {
    const modal = await this.modalCtrl.create({
      component: InviteModalComponent,
      componentProps: { chat: this.currentChat },
    });
    await modal.present();
    const { data } = await modal.onDidDismiss();
    if (data) {
      this.currentChat = data;
      this.title = this.chatTitle(data);
      this.participants = [...(data.participants ?? [])];
      const currentUser = this.auth.currentUserValue;
      if (currentUser) this.participants.push(currentUser);
    }
  }

  private chatTitle(chat: Chat): string {
    const others = chat.participants ?? [];
    if (chat.type === '1to1' && others.length === 1) {
      return others[0].username ?? chat.name ?? '';
    }
    return chat.name ?? '';
  }
}
