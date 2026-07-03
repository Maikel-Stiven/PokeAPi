import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin } from 'rxjs';
import { switchMap, map } from 'rxjs/operators';
import { PokemonListResponse, PokemonDetail } from '../models/pokemon';
import { PokemonList } from '../pokemon-list/pokemon-list';

@Injectable({
  providedIn: 'root',
})
export class Pokemon {
  private apiUrl = 'https://pokeapi.co/api/v2/pokemon';

  constructor(private http: HttpClient){}

  getPokemons(limit: number = 20, offset: number = 0): Observable<PokemonDetail[]>{
    return this.http.get<PokemonListResponse>(`${this.apiUrl}?limit=${limit}&offset=${offset}`).pipe(
      switchMap((response: PokemonListResponse) => {
        const detailRequests$: Observable<PokemonDetail>[] = response.results.map(pokemon => 
          this.http.get<PokemonDetail>(pokemon.url)
        );
        return forkJoin(detailRequests$);
      }),
      map((pokemonDetails: PokemonDetail[]) => {
        return pokemonDetails;
      })
    );
  }

  getPokemonsByName(name:string): Observable<PokemonDetail>{
    return this.http.get<PokemonDetail>(`${this.apiUrl}/${name.trim().toLowerCase()}`);
  }
}
