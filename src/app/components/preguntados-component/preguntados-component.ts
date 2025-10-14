import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DbzService, Character } from '../../services/preguntados.services';

@Component({
  selector: 'app-preguntados',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './preguntados-component.html',
  styleUrls: ['./preguntados-component.scss']
})
export class PreguntadosComponent implements OnInit {
  personajes: Character[] = [];
  personajeActual!: Character;
  puntaje: number = 0;
  puntosTotales: number = 0;
  mensaje: string = '';
  juegoTerminado: boolean = false;
  loading: boolean = true;

  constructor(private dbzService: DbzService) {}

  ngOnInit() {
    this.loading = true;
    this.dbzService.getCharacters(50).subscribe({
      next: chars => {
        if (!chars.length) {
          this.mensaje = '❌ No se pudieron cargar los personajes.';
          this.loading = false;
          return;
        }
        this.personajes = this.mezclar(chars);
        this.iniciarJuego();
        this.loading = false;
      },
      error: err => {
        console.error('Error fetching characters:', err);
        this.mensaje = '❌ Error al cargar los personajes.';
        this.loading = false;
      }
    });
  }

  iniciarJuego() {
    if (!this.personajes.length) {
      this.mensaje = '❌ No hay personajes disponibles.';
      this.juegoTerminado = true;
      return;
    }

    this.puntaje = 0;
    this.juegoTerminado = false;
    this.mensaje = '';
    this.personajeActual = this.sacarPersonaje()!;
  }

  mezclar(array: Character[]): Character[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  sacarPersonaje(): Character | undefined {
    return this.personajes.pop();
  }

  adivinar(nombre: string) {
    if (this.juegoTerminado) return;

    const siguiente = this.sacarPersonaje();
    if (!siguiente) {
      this.juegoTerminado = true;
      this.mensaje = '🏁 ¡No quedan más personajes!';
      return;
    }

    if (nombre.toLowerCase() === siguiente.name.toLowerCase()) {
      this.puntaje++;
      this.puntosTotales++;
      this.mensaje = '✅ Correcto!';
    } else {
      this.mensaje = `❌ Fallaste! Era ${siguiente.name}`;
      this.juegoTerminado = true;
    }

    this.personajeActual = siguiente;

    if (!this.personajes.length) {
      this.juegoTerminado = true;
      this.mensaje = '🏁 ¡No quedan más personajes!';
    }
  }
}
