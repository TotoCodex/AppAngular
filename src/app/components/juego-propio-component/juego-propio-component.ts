import { Component, HostListener, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { supabase } from '../../../supabaseClient';
import { RouterModule } from '@angular/router';

interface Bloque {
  x: number;
  y: number;
  velocidad: number;
}

interface RankingItem {
  jugador: string;
  puntaje: number;
}

@Component({
  selector: 'app-juego-propio',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './juego-propio-component.html',
  styleUrls: ['./juego-propio-component.scss']
})
export class JuegoPropioComponent implements OnInit, OnDestroy {
  @Output() salirJuego = new EventEmitter<void>();

  jugadorX = 180;
  bloques: Bloque[] = [];
  puntaje = 0;
  vidas = 5;
  anchoContenedor = 400;
  altoContenedor = 500;
  juegoTerminado = false;
  intervalo!: any;
  jugador: string | null = null;
  ranking: RankingItem[] = [];

  ngOnInit() {
    this.iniciarJuego();
  }

  ngOnDestroy() {
    clearInterval(this.intervalo);
    this.bloques = [];
    this.ranking = [];
  }

  iniciarJuego() {
    this.puntaje = 0;
    this.vidas = 5;
    this.juegoTerminado = false;
    this.bloques = [];
    this.ranking = [];
    this.intervalo = setInterval(() => this.actualizar(), 50);
  }

  reiniciar() {
    clearInterval(this.intervalo);
    this.iniciarJuego();
  }

  salir() {
    clearInterval(this.intervalo);
    this.juegoTerminado = false;
    this.bloques = [];
    this.ranking = [];
    this.salirJuego.emit(); // Padre destruye componente
  }

  actualizar() {
    if (this.juegoTerminado) return;

    if (Math.random() < 0.05) {
      this.bloques.push({
        x: Math.random() * (this.anchoContenedor - 30),
        y: 0,
        velocidad: 5 + Math.random() * 3
      });
    }

    this.bloques.forEach(b => (b.y += b.velocidad));

    this.bloques.forEach(b => {
      if (b.y + 30 > this.altoContenedor - 40 && Math.abs(b.x - this.jugadorX) < 30) {
        this.vidas--;
        b.y = this.altoContenedor + 100;
        if (this.vidas <= 0) this.finalizarJuego();
      }
    });

    this.bloques = this.bloques.filter(b => b.y < this.altoContenedor + 50);
    this.puntaje++;
  }

  @HostListener('document:keydown', ['$event'])
  moverJugador(event: KeyboardEvent) {
    if (this.juegoTerminado) return;
    if (event.key === 'ArrowLeft') this.jugadorX = Math.max(0, this.jugadorX - 20);
    if (event.key === 'ArrowRight') this.jugadorX = Math.min(this.anchoContenedor - 30, this.jugadorX + 20);
  }

  async guardarPuntaje() {
    const { data: { session } } = await supabase.auth.getSession();
    this.jugador = session?.user?.email ?? 'Anónimo';
    if (!this.jugador) return;

    const { data: existingData } = await supabase
      .from('juego_propio_scores')
      .select('*')
      .eq('jugador', this.jugador)
      .limit(1)
      .single();

    if (!existingData) {
      await supabase.from('juego_propio_scores').insert([{ jugador: this.jugador, puntaje: this.puntaje, fecha: new Date() }]);
    } else if (this.puntaje > existingData.puntaje) {
      await supabase.from('juego_propio_scores').update({ puntaje: this.puntaje, fecha: new Date() }).eq('jugador', this.jugador);
    }
  }

  async obtenerTop5() {
    const { data } = await supabase.from('juego_propio_scores').select('*').order('puntaje', { ascending: false }).limit(5);
    return data as RankingItem[] || [];
  }

  async finalizarJuego() {
    clearInterval(this.intervalo);
    this.juegoTerminado = true;
    await this.guardarPuntaje();
    this.ranking = await this.obtenerTop5();
  }
}
