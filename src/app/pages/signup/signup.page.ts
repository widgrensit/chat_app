import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonContent, IonItem, IonInput, IonRow, IonCol, IonButton,
} from '@ionic/angular/standalone';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
    IonContent, IonItem, IonInput, IonRow, IonCol, IonButton,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button></ion-back-button></ion-buttons>
        <ion-title>Create account</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="container">
        <form [formGroup]="submitForm" (ngSubmit)="onSubmit()">
          <ion-item lines="full">
            <ion-input formControlName="username" type="text" placeholder="Username"></ion-input>
          </ion-item>
          <ion-item lines="full">
            <ion-input formControlName="password" type="password" placeholder="Password"></ion-input>
          </ion-item>
          <ion-item lines="full">
            <ion-input formControlName="email" type="text" placeholder="Email"></ion-input>
          </ion-item>
          <ion-item lines="full">
            <ion-input formControlName="phoneNumber" type="text" placeholder="Phone number"></ion-input>
          </ion-item>
          <ion-row>
            <ion-col>
              <ion-button type="submit" color="danger" expand="block" [disabled]="loading">Sign Up</ion-button>
            </ion-col>
          </ion-row>
        </form>
      </div>
    </ion-content>
  `,
})
export class SignupPage {
  private userService = inject(UserService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  submitForm = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
    email: [''],
    phoneNumber: [''],
  });

  loading = false;
  error = '';

  onSubmit() {
    if (this.submitForm.invalid) return;
    this.loading = true;
    const { username, password, email, phoneNumber } = this.submitForm.value;
    this.userService.signup(username!, password!, email!, phoneNumber!).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) => {
        this.error = err;
        this.loading = false;
      },
    });
  }
}
