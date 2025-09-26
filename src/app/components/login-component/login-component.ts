import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { supabase } from '../../../supabaseClient';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login-component.html',
  styleUrls: ['./login-component.scss']
})
export class LoginComponent {
  loginForm: FormGroup;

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
      console.error('❌ Error al iniciar sesión:', authError.message);
      alert('❌ Credenciales inválidas. Intenta nuevamente.');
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

    alert(`✅ Bienvenido ${email}`);
    this.router.navigate(['/home-aux']);
  }

  /**
   * Fill in account credentials quickly.
   * @param email preset email
   * @param password preset password
   * @param autoLogin if true, auto-submit after filling
   */
  fillAccount(email: string, password: string, autoLogin: boolean = false): void {
    this.loginForm.patchValue({
      email: email,
      password: password
    });

    if (autoLogin) {
      this.onSubmit();
    }
  }
}
