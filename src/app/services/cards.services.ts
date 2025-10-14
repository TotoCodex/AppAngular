import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CardsService {
  // External API endpoint for a full deck of 52 cards
  private apiUrl = 'https://deckofcardsapi.com/api/deck/new/draw/?count=52';

  constructor(private http: HttpClient) {}

  // Fetch all cards and return only image URLs
  getCards(): Observable<string[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map(response => response.cards.map((c: any) => c.image))
    );
  }
}
