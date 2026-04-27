# Respostas do assessment tecnico

## 1.1 Refatoracao

```ts
interface Produto {
  readonly id: number;
  readonly descricao: string;
  readonly quantidadeEstoque: number;
}

class Verdureira {
  private readonly produtos: readonly Produto[] = [
    { id: 1, descricao: 'Maca', quantidadeEstoque: 20 },
    { id: 2, descricao: 'Laranja', quantidadeEstoque: 0 },
    { id: 3, descricao: 'Limao', quantidadeEstoque: 20 },
  ];

  getDescricaoProduto(produtoId: number): string {
    const produto = this.getProdutoById(produtoId);
    return `${produto.id} - ${produto.descricao} (${produto.quantidadeEstoque}x)`;
  }

  hasEstoqueProduto(produtoId: number): boolean {
    return this.getProdutoById(produtoId).quantidadeEstoque > 0;
  }

  private getProdutoById(produtoId: number): Produto {
    const produto = this.produtos.find(({ id }) => id === produtoId);

    if (!produto) {
      throw new Error('Produto nao encontrado.');
    }

    return produto;
  }
}
```

## 1.2 Generics e tipos utilitarios

```ts
interface PaginaParams {
  readonly pagina: number;
  readonly tamanho: number;
}

interface Pagina<T> {
  readonly itens: readonly T[];
  readonly total: number;
}

function filtrarEPaginar<T>(
  data: readonly T[],
  filterFn: (item: T) => boolean,
  params: PaginaParams,
): Pagina<T> {
  const filtrados = data.filter(filterFn);
  const inicio = (params.pagina - 1) * params.tamanho;

  return {
    itens: filtrados.slice(inicio, inicio + params.tamanho),
    total: filtrados.length,
  };
}

interface Usuario {
  readonly id: string;
  readonly nome: string;
}

const usuarios: readonly Usuario[] = [
  { id: '1', nome: 'Ana' },
  { id: '2', nome: 'Bruno' },
  { id: '3', nome: 'Bianca' },
];

const pagina = filtrarEPaginar(
  usuarios,
  (usuario) => usuario.nome.startsWith('B'),
  { pagina: 1, tamanho: 10 },
);
```

## 2.1 Change Detection e OnPush

Problema: `texto` e `contador` sao mutados imperativamente, mas o componente esta em `OnPush` e nao recebe novo `@Input`, nem usa `async`, nem chama `markForCheck()`.

Correcao:

```ts
import { ChangeDetectorRef } from '@angular/core';

constructor(
  private readonly pessoaService: PessoaService,
  private readonly cdr: ChangeDetectorRef,
) {}

ngOnInit(): void {
  this.subscriptionBuscarPessoa = this.pessoaService.buscarPorId(1).subscribe((pessoa) => {
    this.texto = `Nome: ${pessoa.nome}`;
    this.cdr.markForCheck();
  });

  setInterval(() => {
    this.contador++;
    this.cdr.markForCheck();
  }, 1000);
}
```

## 2.2 RxJS sem subscribe aninhado

```ts
ngOnInit(): void {
  const pessoaId = 1;

  this.pessoaService
    .buscarPorId(pessoaId)
    .pipe(
      switchMap((pessoa) =>
        this.pessoaService.buscarQuantidadeFamiliares(pessoaId).pipe(
          map((qtd) => `Nome: ${pessoa.nome} | familiares: ${qtd}`),
        ),
      ),
      takeUntilDestroyed(this.destroyRef),
    )
    .subscribe((texto) => {
      this.texto = texto;
    });
}
```

Escolha do operador: `switchMap` encadeia a segunda chamada sem aninhar `subscribe` e cancela a execucao anterior caso a origem emita novamente.

## 2.3 Busca com debounce

```ts
@Injectable({ providedIn: 'root' })
export class BuscaPessoaService {
  buscarPorNome(termo: string): Observable<readonly string[]> {
    return of(['Joao', 'Maria', 'Marina']).pipe(
      delay(400),
      map((itens) =>
        itens.filter((item) => item.toLowerCase().includes(termo.toLowerCase())),
      ),
    );
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <input type="search" [formControl]="searchControl" />

    @if (loading$ | async) {
      <p>Carregando...</p>
    }

    <ul>
      @for (resultado of resultados$ | async; track resultado) {
        <li>{{ resultado }}</li>
      }
    </ul>
  `,
})
export class BuscaPessoaComponent {
  private readonly buscaService = inject(BuscaPessoaService);
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly loadingSubject = new BehaviorSubject(false);
  readonly loading$ = this.loadingSubject.asObservable();

  readonly resultados$ = this.searchControl.valueChanges.pipe(
    startWith(this.searchControl.getRawValue()),
    debounceTime(500),
    distinctUntilChanged(),
    tap(() => this.loadingSubject.next(true)),
    switchMap((termo) =>
      this.buscaService.buscarPorNome(termo).pipe(
        catchError(() => of([])),
        finalize(() => this.loadingSubject.next(false)),
      ),
    ),
  );
}
```

## 2.4 Performance

- `trackBy` evita recriar todos os elementos da lista quando apenas um item muda.
- `OnPush` reduz ciclos porque o componente so participa do check quando ha nova referencia, evento local, `async` ou sinal consumido.
- `Default` faria a lista inteira entrar em verificacao a cada tick global de change detection.

## 3.1 Angular Signals - contador de carrinho

```ts
interface ItemCarrinho {
  readonly id: string;
  readonly nome: string;
  readonly quantidade: number;
  readonly preco: number;
}

@Component({
  standalone: true,
  template: `
    <button type="button" (click)="adicionar()">Adicionar</button>
    <button type="button" (click)="remover('1')">Remover</button>
    <p>Total: {{ total() | currency:'BRL' }}</p>
  `,
})
export class CarrinhoComponent {
  readonly totalChange = output<number>();
  readonly itens = signal<readonly ItemCarrinho[]>([]);
  readonly total = computed(() =>
    this.itens().reduce((acc, item) => acc + item.quantidade * item.preco, 0),
  );

  constructor() {
    effect(() => {
      this.totalChange.emit(this.total());
    });
  }

  adicionar(): void {
    this.itens.update((itens) => [
      ...itens,
      { id: crypto.randomUUID(), nome: 'Produto', quantidade: 1, preco: 10 },
    ]);
  }

  remover(itemId: string): void {
    this.itens.update((itens) => itens.filter((item) => item.id !== itemId));
  }
}
```

## 3.2 Estrutura NgRx para To-do

```ts
// todo.actions.ts
export const loadTodos = createAction('[Todo] Load Todos');
export const loadTodosSuccess = createAction(
  '[Todo] Load Todos Success',
  props<{ todos: readonly Todo[] }>(),
);
export const loadTodosError = createAction(
  '[Todo] Load Todos Error',
  props<{ error: string }>(),
);
export const toggleTodoComplete = createAction(
  '[Todo] Toggle Complete',
  props<{ todoId: string }>(),
);

// todo.reducer.ts
export interface TodoState {
  readonly todos: readonly Todo[];
  readonly loading: boolean;
  readonly error: string | null;
}

export const initialState: TodoState = {
  todos: [],
  loading: false,
  error: null,
};

export const todoReducer = createReducer(
  initialState,
  on(loadTodos, (state) => ({ ...state, loading: true, error: null })),
  on(loadTodosSuccess, (state, { todos }) => ({ ...state, loading: false, todos })),
  on(loadTodosError, (state, { error }) => ({ ...state, loading: false, error })),
  on(toggleTodoComplete, (state, { todoId }) => ({
    ...state,
    todos: state.todos.map((todo) =>
      todo.id === todoId ? { ...todo, completed: !todo.completed } : todo,
    ),
  })),
);

// todo.selectors.ts
export const selectTodoState = createFeatureSelector<TodoState>('todo');

export const selectAllTodos = createSelector(
  selectTodoState,
  (state) => state.todos,
);

export const selectPendingTodos = createSelector(
  selectAllTodos,
  (todos) => todos.filter((todo) => !todo.completed),
);

// todo.effects.ts
@Injectable()
export class TodoEffects {
  private readonly actions$ = inject(Actions);
  private readonly http = inject(HttpClient);

  readonly loadTodos$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadTodos),
      switchMap(() =>
        this.http.get<readonly Todo[]>('/api/todos').pipe(
          map((todos) => loadTodosSuccess({ todos })),
          catchError(() =>
            of(loadTodosError({ error: 'Nao foi possivel carregar os todos.' })),
          ),
        ),
      ),
    ),
  );
}
```

## 4. Desafio pratico

A aplicacao completa esta implementada em `src/app/features/users` e cobre:

- listagem em cards;
- busca com `debounceTime(300)` e `switchMap`;
- loading, erro, retry e empty state;
- modal de cadastro e edicao;
- validacao de formulario;
- paginacao;
- testes com Vitest;
- README com setup e decisoes tecnicas.
