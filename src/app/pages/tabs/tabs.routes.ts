import { Routes } from '@angular/router';

export const tabsRoutes: Routes = [
  {
    path: 'contacts',
    loadComponent: () => import('../contacts/contacts.page').then((m) => m.ContactsPage),
  },
  {
    path: 'chats',
    loadComponent: () => import('../chats/chats.page').then((m) => m.ChatsPage),
  },
  {
    path: 'chats/messages/:chatId',
    loadComponent: () => import('../messages/messages.page').then((m) => m.MessagesPage),
  },
  { path: '', redirectTo: 'contacts', pathMatch: 'full' },
];
