import { Component, OnInit, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { supabase } from '../../../supabaseClient';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat-component.html',
  styleUrls: ['./chat-component.scss'],
})
export class ChatComponent implements OnInit {
  messages: any[] = [];
  newMessage: string = '';
  user: any;

  constructor(private ngZone: NgZone) {}

  async ngOnInit() {
    // Get current session
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error || !session?.user) {
      alert('You must be logged in to use chat.');
      return;
    }
    this.user = session.user;

    // Load existing messages
    const { data } = await supabase
      .from('messages')
      .select('id, content, created_at, user_id, user_email')
      .order('created_at', { ascending: true });
    this.messages = data || [];

    // Subscribe to real-time inserts
    supabase
      .channel('room1')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          // Update the messages array inside Angular zone
          this.ngZone.run(() => {
            this.messages = [...this.messages, payload.new];
          });
        }
      )
      .subscribe();
  }

  async sendMessage() {
    if (!this.newMessage.trim()) return;

    if (!this.user) {
      alert('You must be logged in to send messages.');
      return;
    }

    // Insert message with user email
    const { error } = await supabase.from('messages').insert({
      content: this.newMessage,
      user_id: this.user.id,
      user_email: this.user.email
    });

    if (error) {
      console.error('Error sending message:', error.message);
    } else {
      this.newMessage = ''; // clear input
    }
  }
}
