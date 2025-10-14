import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { supabase } from '../../../supabaseClient';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true, // <-- Make standalone
  imports: [ReactiveFormsModule, CommonModule], // <-- Required modules
  templateUrl: './login-component.html',
  styleUrls: ['./login-component.scss']
})
export class LoginComponent {
  loginForm: FormGroup;
  message: string | null = null;
  messageType: 'success' | 'error' | null = null;

  constructor(private fb: FormBuilder, private router: Router) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  async onSubmit() {
    if (this.loginForm.invalid) return;

    const { email, password } = this.loginForm.value;

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (authError) {
      this.setMessage('Credenciales no válidas.', 'error');
      return;
    }

    const user = authData.user;
    const userId = user?.id;
    const now = new Date().toISOString();

    const { error: updateError } = await supabase
      .from('registro')
      .update({ last_login: now })
      .eq('user_id', userId);

    if (updateError) {
      console.warn('⚠️ Usuario autenticado, pero no se pudo guardar el login:', updateError.message);
    }

    const userEmail = authData.user?.email || email;
    this.setMessage(`✅ Bienvenido ${userEmail}`, 'success');

    setTimeout(() => {
      this.router.navigate(['/home-aux']);
    }, 1000);
  }

  fillAccount(email: string, password: string, autoLogin: boolean = false): void {
    this.loginForm.patchValue({ email, password });

    if (autoLogin) this.onSubmit();
  }

  private setMessage(message: string, type: 'success' | 'error') {
    this.message = message;
    this.messageType = type;
  }
}
