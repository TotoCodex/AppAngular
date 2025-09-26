import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-ahorcado-component',
  standalone: true,                  // important for standalone component
  imports: [CommonModule],
  templateUrl: './ahorcado-component.html',
  styleUrls: ['./ahorcado-component.scss'] // fixed typo
})
export class AhorcadoComponent {
  // Example properties for testing
  wordToGuess = 'ANGULAR';
  guessedLetters: string[] = [];
  incorrectGuesses = 0;

  // Example method to guess a letter
  guessLetter(letter: string) {
    if (!this.guessedLetters.includes(letter)) {
      this.guessedLetters.push(letter);
      if (!this.wordToGuess.includes(letter)) {
        this.incorrectGuesses++;
      }
    }
  }
}
