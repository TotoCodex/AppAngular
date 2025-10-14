import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Character {
  name: string;
  origin?: string;
  species?: string;
  abilities?: string[];
  affiliations?: string[];
}

@Injectable({
  providedIn: 'root'
})
export class DbzService {
  private apiUrl = 'https://api.jsongpt.com/json';

  constructor(private http: HttpClient) {}

  getCharacters(limit: number = 50): Observable<Character[]> {
    const prompt = `Generate ${limit} Dragon Ball character names with their origin, species, abilities, and affiliations in JSON array format`;
    const params = { prompt };

    return this.http.get<any>(this.apiUrl, { params }).pipe(
      map(response => {
        try {
          // Parse the returned JSON safely
          return JSON.parse(response.trivia || '[]') as Character[];
        } catch {
          return [];
        }
      })
    );
  }
}
