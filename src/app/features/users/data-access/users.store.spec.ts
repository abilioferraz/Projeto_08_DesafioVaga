import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { PaginatedResponse } from '../../../core/models/pagination.model';
import { UserService } from './user.service';
import { UsersStore } from './users.store';
import { User } from './user.models';

describe('UsersStore', () => {
  let store: UsersStore;
  let userService: UserService;

  const user: User = {
    id: 'usr-123',
    nome: 'Giana Sandrini',
    email: 'giana@attornatus.com.br',
    cpf: '100.000.001-08',
    telefone: '(11) 99876-1122',
    tipoTelefone: 'CELULAR',
    createdAt: '2026-04-01T09:00:00.000Z',
    updatedAt: '2026-04-01T09:00:00.000Z',
  };

  const response: PaginatedResponse<User> = {
    items: [user],
    total: 1,
    pageIndex: 0,
    pageSize: 6,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UsersStore, UserService],
    });

    store = TestBed.inject(UsersStore);
    userService = TestBed.inject(UserService);
  });

  it('loads users and updates the state', () => {
    vi.spyOn(userService, 'getUsers').mockReturnValue(of(response));

    store.loadUsers().subscribe();

    expect(store.users()).toEqual([user]);
    expect(store.total()).toBe(1);
    expect(store.error()).toBeNull();
    expect(store.loading()).toBe(false);
  });

  it('sets an error state when loading fails', () => {
    vi.spyOn(userService, 'getUsers').mockReturnValue(
      throwError(() => new Error('Falha controlada')),
    );

    store.loadUsers().subscribe();

    expect(store.users()).toEqual([]);
    expect(store.total()).toBe(0);
    expect(store.error()).toBe('Falha controlada');
  });

  it('reloads the list after saving a user', () => {
    const saveSpy = vi.spyOn(userService, 'saveUser').mockReturnValue(of(user));
    const loadSpy = vi.spyOn(userService, 'getUsers').mockReturnValue(of(response));
    let savedUser: User | undefined;

    store
      .saveUser({
        id: user.id,
        nome: user.nome,
        email: user.email,
        cpf: user.cpf,
        telefone: user.telefone,
        tipoTelefone: user.tipoTelefone,
      })
      .subscribe((value) => {
        savedUser = value;
      });

    expect(saveSpy).toHaveBeenCalledTimes(1);
    expect(loadSpy).toHaveBeenCalledTimes(1);
    expect(savedUser?.id).toBe(user.id);
    expect(store.saving()).toBe(false);
  });
});
