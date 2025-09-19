// home-aux.component.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-home-aux',
  standalone: true,
  templateUrl: './home-aux-component.html',
  styleUrls: ['./home-aux-component.scss']
})
export class HomeAuxComponent {
  logout() {
    localStorage.removeItem('token');
    // Usa router si lo tienes inyectado, o redirección directa
    window.location.href = '/login';
  }
}
