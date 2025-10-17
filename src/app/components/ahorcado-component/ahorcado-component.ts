import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { supabase } from '../../../supabaseClient';

@Component({
  selector: 'app-ahorcado-component',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ahorcado-component.html',
  styleUrls: ['./ahorcado-component.scss']
})
export class AhorcadoComponent {
  @Output() salirJuego = new EventEmitter<void>();


  wordList: string[] = [
    'AMISTAD','PLAYA','MONTAÑA','CHOCOLATE','LIBERTAD','VENTANA','ESPEJO','CEREBRO',
    'AURORA','PIJAMA','SERPIENTE','COHETE','SIERRA','DIARIO','AZUCAR','LADRILLO',
    'GUITARRA','OCEANO','DESIERTO','ELEFANTE','JARDIN','UNIVERSO','MISTERIO','CRISTAL',
    'SILLON','TELEFONO','ALFOMBRA','PIZARRA','ESTRELLA','VOLCAN','PERFUME','LABERINTO',
    'BUFANDA','PALABRA','SILENCIO','TIEMPO','FAMILIA','ESCUELA','DEPORTE','AVION',
    'ESPADA','ESCUDO','MAGIA','POESIA','ARBOL','FLORERO','RELOJ','CUCHILLO',
    'CARTA','ESCALERA','PARAGUAS','CORAZON','PASEO','BOTELLA','PELICULA','HELADO',
    'PLANETA','VELOCIDAD','TORMENTA','PRISION','CUENTO','LEYENDA','CIUDAD','PUENTE',
    'MONEDA','ANILLO','PINTURA','ESCULTURA','TEATRO','MUSICA','FELICIDAD','TRISTEZA',
    'VERANO','INVIERNO','OTOÑO','PRIMAVERA','ZAPATO','CAMISA','PANTALON','CHAQUETA',
    'PUEBLO','CABAÑA','LAGO','RIO','CASCO','GUANTE','MESA','BANCO',
    'LIBRO','PAPEL','TIJERA','LAPICERO','FUTURO','PASADO','PRESENTE','MEMORIA',
    'SUEÑO','FUEGO','HIELO','SOMBRA'
  ];

  wordToGuess: string;
  guessedLetters: string[] = [];
  incorrectGuesses = 0;
  maxMistakes = 6; 
  win = false;
  gameOver = false;
  ranking: any[] = [];

  sprites = [
    '/assets/sprites/sprite01.png', 
    '/assets/sprites/sprite02.png', 
    '/assets/sprites/sprite03.png', 
    '/assets/sprites/sprite04.png', 
    '/assets/sprites/sprite05.png', 
    '/assets/sprites/sprite06.png', 
    '/assets/sprites/sprite07.png' 
  ];

  constructor() {
    this.wordToGuess = this.getRandomWord();
  }

  get currentSprite() {
    return this.sprites[Math.min(this.incorrectGuesses, this.sprites.length - 1)];
  }

  getRandomWord(): string {
    const index = Math.floor(Math.random() * this.wordList.length);
    return this.wordList[index];
  }

  guessLetter(letter: string) {
    if (this.gameOver || this.guessedLetters.includes(letter)) return;

    this.guessedLetters.push(letter);

    if (!this.wordToGuess.includes(letter)) {
      this.incorrectGuesses++;

      if (this.incorrectGuesses >= this.maxMistakes) { 
        this.finalizarJuego(false);
      }
    } else {
      this.win = this.wordToGuess.split('').every(l => this.guessedLetters.includes(l));
      if (this.win) this.finalizarJuego(true);
    }
  }

  async finalizarJuego(winner: boolean) {
    this.win = winner;
    await new Promise(resolve => setTimeout(resolve, 2000));

    this.gameOver = true;
    await this.guardarPuntaje();
    await this.cargarRanking();
  }

  restartGame() {
    this.wordToGuess = this.getRandomWord();
    this.guessedLetters = [];
    this.incorrectGuesses = 0;
    this.gameOver = false;
    this.win = false;
  }

  salir() {
    this.salirJuego.emit(); 
  }

  async guardarPuntaje() {
    const { data: { session } } = await supabase.auth.getSession();
    const jugador = session?.user?.email ?? 'Anónimo';

    if (!jugador) return;

    const { data: existingData, error: selectError } = await supabase
      .from('ahorcado_scores')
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
        .from('ahorcado_scores')
        .insert([{ jugador, puntaje: this.guessedLetters.length, fecha: new Date() }]);
      if (insertError) console.error('Error guardando puntaje:', insertError);
    } else if (this.guessedLetters.length > existingData.puntaje) {
      const { error: updateError } = await supabase
        .from('ahorcado_scores')
        .update({ puntaje: this.guessedLetters.length, fecha: new Date() })
        .eq('jugador', jugador);
      if (updateError) console.error('Error actualizando puntaje:', updateError);
    }
  }

  async cargarRanking() {
    const { data, error } = await supabase
      .from('ahorcado_scores')
      .select('jugador, puntaje')
      .order('puntaje', { ascending: false }) 
      .limit(5);

    if (!error && data) this.ranking = data;
  }
}
