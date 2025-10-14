import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardsService } from '../../services/cards.services';

@Component({
  selector: 'app-mayor-menor',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mayor-menor-component.html',
  styleUrls: ['./mayor-menor-component.scss']
})
export class MayorMenorComponent implements OnInit {
  mazo: string[] = [];
  cartaActual!: string;
  cartaSiguiente!: string;
  puntaje: number = 0;
  puntosTotales: number = 0;
  mensaje: string = '';
  juegoTerminado: boolean = false;
  loading: boolean = true;

  constructor(private cardsService: CardsService) {}

  ngOnInit() {
    this.loading = true;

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

  // Computed property for remaining cards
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
    const valor = fileName.slice(0, -1); // remove suit letter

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
    if (this.juegoTerminado) return;

    this.cartaSiguiente = this.sacarCarta()!;

    const valorActual = this.valorNumerico(this.cartaActual);
    const valorSiguiente = this.valorNumerico(this.cartaSiguiente);

    // Check the guess
    if (
      (opcion === 'mayor' && valorSiguiente > valorActual) ||
      (opcion === 'menor' && valorSiguiente < valorActual) ||
      (opcion === 'igual' && valorSiguiente === valorActual)
    ) {
      this.puntaje++;
      this.puntosTotales++;
      this.mensaje = '✅ ¡Adivinaste!';
    } else {
      this.mensaje = '❌ Fallaste 😞';
      this.juegoTerminado = true;
    }

    this.cartaActual = this.cartaSiguiente;

    // If no more cards, mark game as finished
    if (this.mazo.length === 0 && !this.juegoTerminado) {
      this.juegoTerminado = true;
      this.mensaje = '🏁 ¡No quedan más cartas!';
    }
  }

  getCartaImagen(cartaUrl: string): string {
    return cartaUrl;
  }
}
