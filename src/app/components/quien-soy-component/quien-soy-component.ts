import { Component } from '@angular/core';

@Component({
  selector: 'app-quien-soy',
  standalone: true,
  templateUrl: './quien-soy-component.html',
  styleUrls: ['./quien-soy-component.scss']
})
export class QuienSoyComponent {
  profileImageUrl: string = 'https://cgwzuyyrqffouwbfldfo.supabase.co/storage/v1/object/public/imagenes/foto_perfil.jpg';
}
