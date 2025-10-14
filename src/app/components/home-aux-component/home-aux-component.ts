import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // needed for *ngIf, *ngFor
import { ChatComponent } from '../chat-component/chat-component';
import { AhorcadoComponent } from '../ahorcado-component/ahorcado-component';
import { MayorMenorComponent } from '../mayor-menor-component/mayor-menor-component';
import { PreguntadosComponent } from '../preguntados-component/preguntados-component'; // <-- import Preguntados
import { supabase } from '../../../supabaseClient';

@Component({
  selector: 'app-home-aux',
  standalone: true,
  imports: [
    CommonModule,
    ChatComponent,
    AhorcadoComponent,
    MayorMenorComponent,
    PreguntadosComponent // <-- add to imports
  ],
  templateUrl: './home-aux-component.html',
  styleUrls: ['./home-aux-component.scss']
})
export class HomeAuxComponent implements OnInit {
  isChatOpen = false;
  selectedGame: string | null = null;
  email: string | null = null;
  sidebarOpen = false;

  async ngOnInit() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      this.email = session?.user?.email ?? null;
    } catch (error) {
      console.error('Error fetching session:', error);
      this.email = null;
    }
  }

  logout() {
    localStorage.removeItem('token');
    window.location.href = '/login';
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
}
