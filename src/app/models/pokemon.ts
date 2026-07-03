export interface PokemonResult {
    name: string;
    url: string;
}

export interface PokemonListResponse{
    count: number;
    next: string | null;
    previous: string | null;
    results: PokemonResult[]; 
}

export interface PokemonType{
    slot: number;
    type: {
        name: string;
        url: string;
    };
}

export interface PokemonDetail{
    id: number;
    name: string;
    height: number;
    weight: number;
    base_experience: number;
    sprites:{
        front_default: string;
        other?: {
            'official-artwork'?:{
                front_default: string;
            };
        };
    };
    types: PokemonType[];
}