import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common'; // ✅ Agregado
import { supabase } from '../../../supabaseClient';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CommonModule // ✅ Agregado aquí para habilitar *ngIf y ngClass
  ],
  templateUrl: './register-component.html',
  styleUrls: ['./register-component.scss']
})
export class RegisterComponent {
  registerForm: FormGroup;
  message: string | null = null;
  messageType: 'success' | 'error' | null = null;

  constructor(private fb: FormBuilder, private router: Router) {
    this.registerForm = this.fb.group({
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  async onSubmit() {
    if (this.registerForm.invalid) return;

    const { nombre, apellido, email, password } = this.registerForm.value;

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      if (authError.message.toLowerCase().includes('already')) {
        this.setMessage('❌ Este email ya está registrado. Intenta iniciar sesión.', 'error');
      } else {
        this.setMessage('Error al registrar usuario: ' + authError.message, 'error');
      }
      return;
    }

    const { error: dbError } = await supabase
      .from('registro')
      .insert([{
        registro_nombre: nombre,
        registro_apellido: apellido,
        registro_email: email,
      }]);

    if (dbError) {
      this.setMessage('Usuario creado, pero falló guardar datos adicionales.', 'error');
    } else {
      this.setMessage('✅ Registro exitoso. Redirigiendo...', 'success');
      setTimeout(() => this.router.navigate(['/home-aux']), 1500);
    }

    this.registerForm.reset();
  }

  private setMessage(message: string, type: 'success' | 'error') {
    this.message = message;
    this.messageType = type;
  }
}
