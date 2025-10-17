import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardsService } from '../../services/cards.services';
import { supabase } from '../../../supabaseClient';

@Component({
  selector: 'app-mayor-menor',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mayor-menor-component.html',
  styleUrls: ['./mayor-menor-component.scss']
})
export class MayorMenorComponent implements OnInit {
  @Output() salirJuego = new EventEmitter<void>();

  mazo: string[] = [];
  cartaActual!: string;
  cartaSiguiente!: string;
  puntaje: number = 0;
  puntosTotales: number = 0;
  mensaje: string = '';
  juegoTerminado: boolean = false;
  loading: boolean = true;
  ranking: any[] = [];
  vidas: number = 5; // 👈 NUEVO

  constructor(private cardsService: CardsService) {}

  ngOnInit() {
    this.cargarCartas();
  }

  async cargarCartas() {
    this.loading = true;
    this.juegoTerminado = false;
    this.mensaje = '';
    this.vidas = 5;
    this.puntaje = 0;

    this.cardsService.getCards().subscribe({
      next: urls => {
        if (!urls || urls.length === 0) {
          this.mensaje = '❌ No se pudieron cargar las cartas.';
          this.loading = false;
          return;
        }

        this.mazo = this.mezclar(urls);
        this.iniciarJuego();
        this.loading = false;
      },
      error: err => {
        console.error('Error fetching cards:', err);
        this.mensaje = '❌ Error al cargar las cartas.';
        this.loading = false;
      }
    });
  }

  get cartasRestantes(): number {
    return this.mazo.length;
  }

  iniciarJuego() {
    if (!this.mazo || this.mazo.length === 0) {
      this.mensaje = '❌ El mazo está vacío.';
      this.juegoTerminado = true;
      return;
    }

    this.puntaje = 0;
    this.juegoTerminado = false;
    this.mensaje = '';
    this.cartaActual = this.sacarCarta()!;
  }

  mezclar(array: string[]): string[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  sacarCarta(): string | undefined {
    return this.mazo.pop();
  }

  valorNumerico(cartaUrl: string): number {
    const fileName = cartaUrl.split('/').pop()?.replace('.png', '') ?? '';
    const valor = fileName.slice(0, -1);

    const valores: Record<string, number> = {
      '2': 2, '3': 3, '4': 4, '5': 5,
      '6': 6, '7': 7, '8': 8, '9': 9,
      '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14
    };

    if (!(valor in valores)) {
      console.warn('Carta desconocida:', cartaUrl);
      return 2;
    }

    return valores[valor];
  }

  adivinar(opcion: 'mayor' | 'menor' | 'igual') {
    if (this.juegoTerminado || this.vidas <= 0) return;

    this.cartaSiguiente = this.sacarCarta()!;

    const valorActual = this.valorNumerico(this.cartaActual);
    const valorSiguiente = this.valorNumerico(this.cartaSiguiente);

    if (
      (opcion === 'mayor' && valorSiguiente > valorActual) ||
      (opcion === 'menor' && valorSiguiente < valorActual) ||
      (opcion === 'igual' && valorSiguiente === valorActual)
    ) {
      this.puntaje++;
      this.puntosTotales++;
      this.mensaje = '✅ ¡Adivinaste!';
    } else {
      this.vidas--; // 👈 resta una vida
      this.mensaje = `❌ Fallaste 😞 — Te quedan ${this.vidas} vidas`;
      if (this.vidas <= 0) {
        this.mensaje = '💀 ¡Se acabaron las vidas!';
        this.juegoTerminado = true;
        this.guardarPuntaje();
      }
    }

    this.cartaActual = this.cartaSiguiente;

    if (this.mazo.length === 0 && !this.juegoTerminado) {
      this.juegoTerminado = true;
      this.mensaje = '🏁 ¡No quedan más cartas!';
      this.guardarPuntaje();
    }
  }

  getCartaImagen(cartaUrl: string): string {
    return cartaUrl;
  }

  async guardarPuntaje() {
    const { data: { session } } = await supabase.auth.getSession();
    const jugador = session?.user?.email ?? 'Anónimo';
    if (!jugador) return;

    // Buscar si ya existe el jugador
    const { data: existingData, error: selectError } = await supabase
      .from('mayor_menor_scores')
      .select('*')
      .eq('jugador', jugador)
      .limit(1)
      .single();

    if (selectError && selectError.code !== 'PGRST116') {
      console.error('Error buscando jugador:', selectError);
      return;
    }

    if (!existingData) {
      // Insertar nuevo jugador
      const { error: insertError } = await supabase
        .from('mayor_menor_scores')
        .insert([{ jugador, puntaje: this.puntaje, fecha: new Date() }]);
      if (insertError) console.error('Error guardando puntaje:', insertError);
    } else {
      // Actualizar si el puntaje es mayor
      if (this.puntaje > existingData.puntaje) {
        const { error: updateError } = await supabase
          .from('mayor_menor_scores')
          .update({ puntaje: this.puntaje, fecha: new Date() })
          .eq('jugador', jugador);
        if (updateError) console.error('Error actualizando puntaje:', updateError);
      }
    }

    await this.cargarRanking();
  }

  async cargarRanking() {
    const { data, error } = await supabase
      .from('mayor_menor_scores')
      .select('jugador, puntaje')
      .order('puntaje', { ascending: false })
      .limit(5);

    if (!error && data) {
      this.ranking = data;
    }
  }

  reiniciarJuego() {
    this.cargarCartas();
  }

  salir() {
    this.juegoTerminado = false;
    this.ranking = [];
    this.salirJuego.emit(); // 👈 notifica al padre para cerrar el juego
  }
}
