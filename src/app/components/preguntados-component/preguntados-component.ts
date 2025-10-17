import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DbzService, Character } from '../../services/preguntados.services';
import { supabase } from '../../../supabaseClient';

interface Option {
  name: string;
  correct: boolean;
}

@Component({
  selector: 'app-preguntados',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './preguntados-component.html',
  styleUrls: ['./preguntados-component.scss']
})
export class PreguntadosComponent implements OnInit {
  @Output() salirJuego = new EventEmitter<void>(); // Evento al padre

  personajes: Character[] = [];
  personajeActual!: Character;
  opciones: Option[] = [];
  puntaje: number = 0;
  puntosTotales: number = 0;
  mensaje: string = '';
  loading: boolean = true;

  vidas: number = 5;
  maxVidas: number = 5;

  juegoTerminado: boolean = false;
  ranking: any[] = [];

  constructor(private dbzService: DbzService) {}

  ngOnInit() {
    this.cargarPersonajes();
  }

  cargarPersonajes() {
    this.loading = true;
    this.juegoTerminado = false;
    this.mensaje = '';

    this.dbzService.getCharacters().subscribe({
      next: (chars: Character[]) => {
        if (!chars.length) {
          this.mensaje = '❌ No se pudieron cargar los personajes.';
          this.loading = false;
          this.juegoTerminado = true;
          return;
        }
        this.personajes = this.mezclar(chars);
        this.iniciarJuego();
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error fetching characters:', err);
        this.mensaje = '❌ Error al cargar los personajes.';
        this.loading = false;
        this.juegoTerminado = true;
      }
    });
  }

  iniciarJuego() {
    this.puntaje = 0;
    this.puntosTotales = 0;
    this.vidas = this.maxVidas;
    this.juegoTerminado = false;
    this.mensaje = '';
    this.siguientePregunta();
  }

  mezclar<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  siguientePregunta() {
    if (this.personajes.length === 0) {
      this.juegoTerminado = true;
      this.mensaje = '🏁 ¡No quedan más personajes!';
      this.guardarPuntaje();
      return;
    }

    this.personajeActual = this.sacarPersonaje()!;

    const opcionesSet: Option[] = [
      { name: this.personajeActual.name, correct: true }
    ];

    const restantes = this.personajes.filter(p => p.name !== this.personajeActual.name);
    const seleccionados = this.mezclar(restantes).slice(0, 3);
    seleccionados.forEach(p => opcionesSet.push({ name: p.name, correct: false }));

    this.opciones = this.mezclar(opcionesSet);
  }

  elegirOpcion(opcion: Option) {
    if (opcion.correct) {
      this.puntaje++;
      this.puntosTotales++;
      this.mensaje = '✅ Correcto!';
    } else {
      this.vidas--;
      this.mensaje = `❌ Fallaste! Era ${this.personajeActual.name}`;
    }

    if (this.vidas <= 0) {
      this.juegoTerminado = true;
      this.mensaje = `💀 ¡Juego terminado! Tu puntaje: ${this.puntaje}`;
      this.guardarPuntaje();
      return;
    }

    setTimeout(() => {
      this.mensaje = '';
      this.siguientePregunta();
    }, 1000);
  }

  sacarPersonaje(): Character | undefined {
    return this.personajes.pop();
  }

  async guardarPuntaje() {
    const { data: { session } } = await supabase.auth.getSession();
    const jugador = session?.user?.email ?? 'Anónimo';
    if (!jugador) return;

    // Buscar si ya existe el jugador
    const { data: existingData, error: selectError } = await supabase
      .from('preguntados_scores')
      .select('*')
      .eq('jugador', jugador)
      .limit(1)
      .single();

    if (selectError && selectError.code !== 'PGRST116') {
      console.error('Error buscando jugador:', selectError);
      return;
    }

    if (!existingData) {
      const { error: insertError } = await supabase
        .from('preguntados_scores')
        .insert([{ jugador, puntaje: this.puntaje, fecha: new Date() }]);
      if (insertError) console.error('Error guardando puntaje:', insertError);
    } else {
      if (this.puntaje > existingData.puntaje) {
        const { error: updateError } = await supabase
          .from('preguntados_scores')
          .update({ puntaje: this.puntaje, fecha: new Date() })
          .eq('jugador', jugador);
        if (updateError) console.error('Error actualizando puntaje:', updateError);
      }
    }

    await this.cargarRanking();
  }

  async cargarRanking() {
    const { data, error } = await supabase
      .from('preguntados_scores')
      .select('jugador, puntaje')
      .order('puntaje', { ascending: false })
      .limit(5);

    if (!error && data) this.ranking = data;
  }

  reiniciarJuego() {
    this.cargarPersonajes();
  }

  salir() {
    // Emitimos al padre para que cierre este componente
    this.salirJuego.emit();
  }
}
