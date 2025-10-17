import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common'; // needed for *ngIf, *ngFor
import { ChatComponent } from '../chat-component/chat-component';
import { AhorcadoComponent } from '../ahorcado-component/ahorcado-component';
import { MayorMenorComponent } from '../mayor-menor-component/mayor-menor-component';
import { PreguntadosComponent } from '../preguntados-component/preguntados-component';
import { JuegoPropioComponent } from '../juego-propio-component/juego-propio-component';
import { supabase } from '../../../supabaseClient';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home-aux',
  standalone: true,
  imports: [
    CommonModule,
    ChatComponent,
    AhorcadoComponent,
    MayorMenorComponent,
    PreguntadosComponent,
    JuegoPropioComponent
  ],
  templateUrl: './home-aux-component.html',
  styleUrls: ['./home-aux-component.scss']
})
export class HomeAuxComponent implements OnInit {
  @Output() resetRequested = new EventEmitter<void>(); // EventEmitter for breadcrumb

  isChatOpen = false;
  selectedGame: string | null = null;
  email: string | null = null;
  sidebarOpen = false;

  constructor(private router: Router) {}

  async ngOnInit() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      this.email = session?.user?.email ?? null;
    } catch (error) {
      console.error('Error fetching session:', error);
      this.email = null;
    }
  }

  // Cierra el juego propio (emisión desde JuegoPropioComponent)
  cerrarJuegoPropio() {
    this.selectedGame = null;
  }

  // Fixed logout
  async logout() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) console.error('Error signing out:', error.message);

      localStorage.removeItem('token');

      // Close any open games or chat
      this.selectedGame = null;
      this.isChatOpen = false;
      this.sidebarOpen = false;

      this.router.navigate(['/login']);
    } catch (err) {
      console.error('Logout failed:', err);
    }
  }

  openChat() {
    this.isChatOpen = true;
  }

  closeChat() {
    this.isChatOpen = false;
  }

  selectGame(game: string) {
    this.selectedGame = game;
  }

  backToMenu() {
    this.selectedGame = null;
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  // Navegar a Encuesta
  irEncuesta() {
    this.selectedGame = null; // cerrar cualquier juego abierto
    this.router.navigate(['/encuesta']);
  }

  // NEW: Method called when Home breadcrumb is clicked
  resetUIForBreadcrumb() {
    this.selectedGame = null;
    this.isChatOpen = false;
    this.sidebarOpen = false;

    // Emit event to parent if needed
    this.resetRequested.emit();
  }
}
