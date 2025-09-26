import { Component, OnInit } from '@angular/core';
import { ChatComponent } from '../chat-component/chat-component';
import { AhorcadoComponent } from '../ahorcado-component/ahorcado-component';
import { CommonModule } from '@angular/common';
import { supabase } from '../../../supabaseClient';

@Component({
  selector: 'app-home-aux',
  standalone: true,
  templateUrl: './home-aux-component.html',
  styleUrls: ['./home-aux-component.scss'],
  imports: [ChatComponent, AhorcadoComponent, CommonModule]
})
export class HomeAuxComponent implements OnInit {
  isChatOpen = false;
  selectedGame: string | null = null;
  email: string | null = null;
  sidebarOpen = false; // track sidebar state

  async ngOnInit() {
    const { data: { session } } = await supabase.auth.getSession();
    this.email = session?.user?.email ?? null;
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
