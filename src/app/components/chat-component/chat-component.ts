import { Component, OnInit, NgZone, EventEmitter, Output, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { supabase } from '../../../supabaseClient';

@Component({
  selector: 'app-chat',
  standalone: true, // <-- standalone
  imports: [CommonModule, FormsModule], // <-- required modules
  templateUrl: './chat-component.html',
  styleUrls: ['./chat-component.scss'],
})
export class ChatComponent implements OnInit {
  messages: any[] = [];
  newMessage: string = '';
  user: any;

  @Output() closeChatEvent = new EventEmitter<void>();
  @ViewChild('chatMessages') private chatMessagesRef!: ElementRef;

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

    setTimeout(() => this.scrollToBottom(), 50);

    // Subscribe to real-time inserts
    supabase
      .channel('room1')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          this.ngZone.run(() => {
            this.messages = [...this.messages, payload.new];
            setTimeout(() => this.scrollToBottom(), 50);
          });
        }
      )
      .subscribe();
  }

  onCloseClick() {
    this.closeChatEvent.emit(); // notify parent
  }

  async sendMessage() {
    if (!this.newMessage.trim()) return;
    if (!this.user) {
      alert('You must be logged in to send messages.');
      return;
    }

    const { error } = await supabase.from('messages').insert({
      content: this.newMessage,
      user_id: this.user.id,
      user_email: this.user.email
    });

    if (error) {
      console.error('Error sending message:', error.message);
    } else {
      this.newMessage = '';
      setTimeout(() => this.scrollToBottom(), 50);
    }
  }

  private scrollToBottom(): void {
    try {
      const container = this.chatMessagesRef.nativeElement;
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    } catch (err) {
      console.error('Error scrolling chat:', err);
    }
  }
}
