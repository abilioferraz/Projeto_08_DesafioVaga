import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, finalize, map, Observable, of, switchMap, throwError, tap } from 'rxjs';
import { PaginatedResponse } from '../../../core/models/pagination.model';
import { UserService } from './user.service';
import { SaveUserPayload, User, UsersQueryParams } from './user.models';

function createEmptyPage(query: UsersQueryParams): PaginatedResponse<User> {
  return {
    items: [],
    total: 0,
    pageIndex: query.pageIndex,
    pageSize: query.pageSize,
  };
}

function resolveErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return 'Ocorreu um erro inesperado. Tente novamente.';
}

@Injectable()
export class UsersStore {
  private readonly userService = inject(UserService);

  readonly users = signal<readonly User[]>([]);
  readonly total = signal(0);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly search = signal('');
  readonly pageIndex = signal(0);
  readonly pageSize = signal(6);
  readonly pageSizeOptions = [6, 12, 24] as const;

  readonly hasUsers = computed(() => this.users().length > 0);
  readonly isEmpty = computed(
    () => !this.loading() && !this.error() && this.users().length === 0,
  );
  readonly visibleCountLabel = computed(
    () => `${this.users().length} de ${this.total()} usuarios`,
  );

  updateSearch(search: string): void {
    this.search.set(search.trim());
    this.pageIndex.set(0);
  }

  updatePage(pageIndex: number, pageSize: number): void {
    this.pageIndex.set(pageIndex);
    this.pageSize.set(pageSize);
  }

  loadUsers(): Observable<PaginatedResponse<User>> {
    const query = this.snapshotQuery();
    this.loading.set(true);
    this.error.set(null);

    return this.userService.getUsers(query).pipe(
      tap((response) => {
        this.users.set(response.items);
        this.total.set(response.total);
      }),
      catchError((error: unknown) => {
        this.users.set([]);
        this.total.set(0);
        this.error.set(resolveErrorMessage(error));
        return of(createEmptyPage(query));
      }),
      finalize(() => this.loading.set(false)),
    );
  }

  saveUser(payload: SaveUserPayload): Observable<User> {
    this.saving.set(true);
    this.error.set(null);

    return this.userService.saveUser(payload).pipe(
      switchMap((savedUser) =>
        this.loadUsers().pipe(
          map(() => savedUser),
        ),
      ),
      catchError((error: unknown) => {
        const message = resolveErrorMessage(error);
        this.error.set(message);
        return throwError(() => new Error(message));
      }),
      finalize(() => this.saving.set(false)),
    );
  }

  private snapshotQuery(): UsersQueryParams {
    return {
      search: this.search(),
      pageIndex: this.pageIndex(),
      pageSize: this.pageSize(),
    };
  }
}
