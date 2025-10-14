import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ahorcado-component',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ahorcado-component.html',
  styleUrls: ['./ahorcado-component.scss']
})
export class AhorcadoComponent {
  wordToGuess = 'ANGULAR';
  guessedLetters: string[] = [];
  incorrectGuesses = 0;
  maxMistakes = 6;
  win = false;
  gameOver = false;

  // List of sprite image paths
  sprites = [
    '/assets/sprites/sprite01.png',
    '/assets/sprites/sprite02.png',
    '/assets/sprites/sprite03.png',
    '/assets/sprites/sprite04.png',
    '/assets/sprites/sprite05.png',
    '/assets/sprites/sprite06.png',
    '/assets/sprites/sprite07.png'
  ];

  get currentSprite() {
    return this.sprites[Math.min(this.incorrectGuesses, this.sprites.length - 1)];
  }

  guessLetter(letter: string) {
    if (this.gameOver || this.guessedLetters.includes(letter)) return;

    this.guessedLetters.push(letter);

    if (!this.wordToGuess.includes(letter)) {
      this.incorrectGuesses++;

      // Allow last sprite to show before game over
    if (this.incorrectGuesses > this.maxMistakes || this.currentSprite === this.sprites[this.sprites.length - 1]) {
      this.gameOver = true;
      this.win = false;
    }
    } else {
      // Check if all letters guessed
      this.win = this.wordToGuess.split('').every(l => this.guessedLetters.includes(l));
      if (this.win) this.gameOver = true;
    }
  }

  restartGame() {
    this.guessedLetters = [];
    this.incorrectGuesses = 0;
    this.gameOver = false;
    this.win = false;
  }
}
