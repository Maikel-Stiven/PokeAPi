import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { PokemonDetail } from '../models/pokemon';
import { Subject, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError} from 'rxjs/operators';
import { Pokemon } from '../services/pokemon.service';

@Component({
  selector: 'app-pokemon-list',   
  standalone: false,
  templateUrl: './pokemon-list.html',
  styleUrl: './pokemon-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PokemonList implements OnInit, OnDestroy {
  pokemons: PokemonDetail[] = [];
  displayedPokemons: PokemonDetail[] = [];
  loading: boolean = false;
  error: string | null = null;

  currentPage: number = 1;
  pageSize: number = 25;
  selectedType: string = 'all';

  private searchSubject$ = new Subject<string>();
  isSearching: boolean = false;
  typeList: string[]= ['all', 'fire', 'water', 'grass', 'electric', 'poison', 
  'flying', 'bug', 'normal', 'ground', 'rock', 'psychic', 
  'ice', 'ghost', 'dragon', 'steel', 'fighting', 'fairy'];

  constructor(private pokemonService : Pokemon, private  cdr: ChangeDetectorRef ){}

  ngOnInit(): void{
    this.loadPokemons();
    this.initSearchStream();
    
  }

  ngOnDestroy(): void{
    this.searchSubject$.complete();
  }

  loadPokemons(): void{
    this.loading = true;
    this.error = null;
    this.selectedType = 'all';
    this.isSearching = false;
    this.cdr.markForCheck();

    const offset = (this.currentPage - 1) * this.pageSize;

    this.pokemonService.getPokemons(this.pageSize, offset).subscribe({
      next: (data: PokemonDetail[]) =>{
        this.pokemons = data;
        this.displayedPokemons = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) =>{
        this.error = "No se pudo conectar con la API, verifica tu conexión";
        this.loading = false;
        console.error(err);
        this.cdr.markForCheck();
      }
    });
  }

  private initSearchStream(): void {
    this.searchSubject$.pipe(
      debounceTime(400), 
      distinctUntilChanged(), 
      switchMap((term: string) => {
        if (!term.trim()) {
          this.isSearching = false;
          const offset = (this.currentPage - 1) * this.pageSize;
          return this.pokemonService.getPokemons(this.pageSize, offset);
        }

        this.isSearching = true;
        this.loading = true;
        this.error = null;
        this.selectedType = 'all';
        this.cdr.markForCheck();
        
        return this.pokemonService.getPokemonsByName(term).pipe(
          switchMap(detail => of([detail])), // Convertimos el objeto único en un arreglo para la interfaz
          catchError(() => {
            this.error = `No se encontró ningún Pokémon con el nombre "${term}".`;
            this.loading = false;
            this.cdr.markForCheck();
            return of([]); 
          })
        );
      })
    ).subscribe({
      next: (data: PokemonDetail[]) =>{
        this.displayedPokemons = data;
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }  

  onSearchChange(event: Event): void{
    const inputElement = event.target as HTMLInputElement ;
    this.searchSubject$.next(inputElement.value);
  }

  filterByType(type: string): void{
    this.selectedType = type;
    if (type === 'all'){
      this.displayedPokemons = [...this.pokemons];
    }else{
      this.displayedPokemons = this.pokemons.filter(p =>
        p.types && p.types.some(ty => ty.type.name === type)
      );
    } 
    this.cdr.markForCheck();
  }

  nextPage(): void{
    this.currentPage++;
    this.loadPokemons();
  }

  prevPage(): void{
    if (this.currentPage > 1){
      this.currentPage--;
      this.loadPokemons();
    }
  }
}
