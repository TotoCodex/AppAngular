import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Character {
  name: string;
  imageUrl: string;
  role?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DbzService {
  private apiUrl = 'https://api.jikan.moe/v4/anime/813/characters';

  constructor(private http: HttpClient) {}

  getCharacters(): Observable<Character[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map(response => response.data.map((item: any) => ({
        name: item.character.name,
        imageUrl: item.character.images.jpg.image_url,
        role: item.role
      })))
    );
  }
}
