import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-avatar',
  standalone: true,
  template: `<img [src]="avatarUrl" [style.width.px]="size" [style.height.px]="size" class="avatar" />`,
  styles: [`
    .avatar {
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }
  `],
})
export class AvatarComponent {
  @Input() email = '';
  @Input() name = '';
  @Input() size = 40;

  get avatarUrl(): string {
    if (this.email) {
      return `https://www.gravatar.com/avatar/${this.hashEmail(this.email)}?d=identicon&s=${this.size * 2}`;
    }
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(this.name)}&size=${this.size * 2}&background=random`;
  }

  private hashEmail(email: string): string {
    // Simple hash for gravatar - uses the email directly as gravatar accepts it
    let hash = 0;
    const str = email.trim().toLowerCase();
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
    }
    return Math.abs(hash).toString(16).padStart(32, '0');
  }
}
