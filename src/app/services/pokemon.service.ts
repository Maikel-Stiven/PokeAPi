import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { switchMap, map, catchError } from 'rxjs/operators';
import { PokemonListResponse, PokemonDetail } from '../models/pokemon';
@Injectable({
  providedIn: 'root',
})
export class Pokemon {
  private apiUrl = 'https://pokeapi.co/api/v2/pokemon';

  constructor(private http: HttpClient){}

  getPokemons(limit: number = 20, offset: number = 0): Observable<PokemonDetail[]> {
    return this.http.get<PokemonListResponse>(`${this.apiUrl}?limit=${limit}&offset=${offset}`).pipe(
      switchMap((response: PokemonListResponse) => {
        const detailRequests$: Observable<PokemonDetail | null >[] = response.results.map(pokemon => 
          this.http.get<PokemonDetail>(pokemon.url).pipe(
            catchError(() => of (null))
          )
        );
        return forkJoin(detailRequests$);
      }),
      map((pokemonDetails) => {
        return pokemonDetails.filter((p): p is PokemonDetail => p !== null);
      })
    );
  }

  getPokemonsByType(type: string, limit: number = 20, offset: number = 0): Observable<PokemonDetail[]> {
    return this.http.get<any>(`https://pokeapi.co/api/v2/type/${type.toLowerCase()}`).pipe(
      switchMap((response:any) =>{
        const allTypePokemons = response.pokemon || [];

        const pageSlice = allTypePokemons.slice(offset, offset + limit);

        if (pageSlice.length === 0){
          return of ([]);
        }

        const detailRequests$: Observable<PokemonDetail | null>[] = pageSlice.map((item: any) =>
          this.http.get<PokemonDetail>(item.pokemon.url).pipe(
            catchError(() => of(null))
          )
        );

        return forkJoin(detailRequests$);
      }),
      map((results) => results.filter((p): p is PokemonDetail => p !== null))
    );
  }

  getPokemonsByName(name:string): Observable<PokemonDetail>{
    return this.http.get<PokemonDetail>(`${this.apiUrl}/${name.trim().toLowerCase()}`);
  }
}
