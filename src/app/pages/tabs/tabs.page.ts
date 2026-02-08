import { Component, OnInit, inject } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { peopleOutline, chatbubblesOutline } from 'ionicons/icons';
import { ChatService } from '../../services/chat.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="contacts">
          <ion-icon name="people-outline"></ion-icon>
          <ion-label>Contacts</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="chats">
          <ion-icon name="chatbubbles-outline"></ion-icon>
          <ion-label>Chats</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage implements OnInit {
  private chatService = inject(ChatService);
  private auth = inject(AuthService);

  constructor() {
    addIcons({ peopleOutline, chatbubblesOutline });
  }

  ngOnInit() {
    const user = this.auth.currentUserValue;
    if (user?.id) {
      this.chatService.connect(user.id, '2');
    }
  }
}
