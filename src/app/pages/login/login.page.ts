import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import {
  IonContent, IonGrid, IonRow, IonCol, IonList, IonItem,
  IonInput, IonButton, IonIcon, IonLabel,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { personCircleOutline, lockClosedOutline } from 'ionicons/icons';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule, RouterLink,
    IonContent, IonGrid, IonRow, IonCol, IonList, IonItem,
    IonInput, IonButton, IonIcon, IonLabel,
  ],
  template: `
    <ion-content>
      <ion-grid class="grid1">
        <ion-row class="row1"><ion-col></ion-col></ion-row>
        <ion-row class="row2"><ion-col></ion-col></ion-row>
      </ion-grid>

      <div class="login-overlay">
        <div class="container-login">
          <ion-grid>
            <ion-row>
              <ion-col><h1>Chatapp</h1></ion-col>
            </ion-row>
            <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
              <ion-row>
                <ion-col>
                  <ion-list>
                    <ion-item>
                      <ion-icon name="person-circle-outline"></ion-icon>
                      <ion-input formControlName="username" type="text" placeholder="Username"></ion-input>
                    </ion-item>
                    <br />
                    <ion-item>
                      <ion-icon name="lock-closed-outline"></ion-icon>
                      <ion-input formControlName="password" type="password" placeholder="Password"></ion-input>
                    </ion-item>
                  </ion-list>
                </ion-col>
              </ion-row>
              <ion-row>
                <ion-col>
                  <ion-button type="submit" fill="solid" expand="full" [disabled]="loading">Login</ion-button>
                </ion-col>
              </ion-row>
            </form>
            <ion-row>
              <ion-col>
                <ion-label><h3><a routerLink="/forgot-password">Forgot your password?</a></h3></ion-label>
              </ion-col>
            </ion-row>
            <ion-row>
              <ion-col>
                <ion-label><h3><a routerLink="/signup">Create account</a></h3></ion-label>
              </ion-col>
            </ion-row>
          </ion-grid>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    .grid1 { height: 100%; padding: 0; }
    .row1 {
      height: 50%;
      background: url('/assets/space.jpg') center/cover;
    }
    .row2 { height: 50%; }
    .login-overlay {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      display: flex; align-items: center; justify-content: center;
    }
    .container-login {
      width: 90%;
      padding: 10px;
      background: #fff;
      border-radius: 5px;
      box-shadow: 0 0 10px 1px rgba(0,0,0,0.75);
    }
    ion-icon { margin-right: 15px; }
    ion-button { margin-top: 5px; margin-bottom: 15px; }
    a { text-decoration: none; }
  `],
})
export class LoginPage {
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loginForm = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  loading = false;
  error = '';

  constructor() {
    addIcons({ personCircleOutline, lockClosedOutline });
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/']);
    }
  }

  onSubmit() {
    if (this.loginForm.invalid) return;
    this.loading = true;
    const { username, password } = this.loginForm.value;
    this.auth.login(username!, password!).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
        this.router.navigate([returnUrl]);
      },
      error: (err) => {
        this.error = err;
        this.loading = false;
      },
    });
  }
}
