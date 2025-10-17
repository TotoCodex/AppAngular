import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray, FormControl, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { supabase } from '../../../supabaseClient';

@Component({
  selector: 'app-encuesta',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './encuesta-component.html',
  styleUrls: ['./encuesta-component.scss']
})
export class EncuestaComponent implements OnInit {
  encuestaForm: FormGroup;
  submitted = false;
  mensajeExito: string = '';

  preguntas = [
    { texto: '¿ Recomendarías los juegos a tus amigos ?', tipo: 'radio', opciones: ['Sí', 'No'] },
    { texto: '¿ Cuál o cuáles fueron tus juegos favoritos ?', tipo: 'checkbox', opciones: ['Preguntados', 'Ahorcado', 'Bloques que Caen', 'Mayor o Menor'] },
    { texto: '¿ Qué juego te gustaría ver en el futuro ?', tipo: 'text' },
    { texto: 'Déjanos tu sugerencia', tipo: 'text' }
  ];

  constructor(private fb: FormBuilder, private router: Router) {
    this.encuestaForm = this.fb.group({
      nombre: ['', Validators.required],
      edad: ['', [Validators.required, Validators.min(18), Validators.max(99)]],
      telefono: ['', [Validators.required, Validators.pattern(/^\d{1,10}$/)]],
      respuestas: this.fb.array(this.preguntas.map(() => this.fb.control('', Validators.required)))
    });
  }

  get f() { return this.encuestaForm.controls; }

  getRespuestaControl(i: number): FormControl {
    return (this.encuestaForm.get('respuestas') as FormArray).at(i) as FormControl;
  }

  // Permite solo una selección por pregunta checkbox
  toggleCheckbox(i: number, opcion: string) {
    const control = this.getRespuestaControl(i);
    if (control.value === opcion) {
      control.setValue('');
    } else {
      control.setValue(opcion);
    }
  }

  async enviarEncuesta() {
    this.submitted = true;

    if (this.encuestaForm.invalid) return;

    // Desactivar validaciones y formulario antes del insert
    this.encuestaForm.disable();

    const nuevaRespuesta = {
      nombre: this.f['nombre'].value,
      edad: this.f['edad'].value,
      telefono: this.f['telefono'].value,
      respuestas: this.f['respuestas'].value,
      fecha: new Date().toISOString()
    };

    try {
      const { error } = await supabase
        .from('encuestas')
        .insert([nuevaRespuesta]);

      if (error) throw error;

      // Mostrar mensaje de éxito y ocultar el formulario
      this.mensajeExito = '✅ Formulario enviado con éxito';
      setTimeout(() => this.router.navigate(['/home-aux']), 2000);
    } catch (err) {
      console.error('Error enviando encuesta a Supabase:', err);

      // Rehabilitar el formulario si algo falla
      this.encuestaForm.enable();
    }
  }

  reiniciarFormulario() {
    this.encuestaForm.reset();
    this.submitted = false;
    const respuestasArray = this.encuestaForm.get('respuestas') as FormArray;
    respuestasArray.controls.forEach(ctrl => ctrl.setValue(''));
    this.mensajeExito = '';
    this.router.navigate(['/home-aux']);
  }

  ngOnInit() {}
}
