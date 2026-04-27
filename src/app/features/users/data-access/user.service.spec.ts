import { TestBed } from '@angular/core/testing';
import { PaginatedResponse } from '../../../core/models/pagination.model';
import { UserService } from './user.service';
import { User } from './user.models';

function waitForDelay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

describe('UserService', () => {
  let service: UserService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UserService],
    });

    service = TestBed.inject(UserService);
  });

  it('filters and paginates users by name', async () => {
    let response: PaginatedResponse<User> | undefined;

    service
      .getUsers({
        search: 'giana',
        pageIndex: 0,
        pageSize: 6,
      })
      .subscribe((value) => {
        response = value;
      });

    await waitForDelay(460);

    expect(response?.total).toBe(1);
    expect(response?.items[0]?.nome).toBe('Giana Sandrini');
  });

  it('creates a new user with normalized payload', async () => {
    let createdUser: User | undefined;
    let response: PaginatedResponse<User> | undefined;

    service
      .saveUser({
        nome: '  Enzo   Maia ',
        email: 'ENZO@ATTUS.COM',
        cpf: '10000001333',
        telefone: '11987654321',
        tipoTelefone: 'CELULAR',
      })
      .subscribe((user) => {
        createdUser = user;
      });

    await waitForDelay(320);

    service
      .getUsers({
        search: 'enzo',
        pageIndex: 0,
        pageSize: 6,
      })
      .subscribe((value) => {
        response = value;
      });

    await waitForDelay(460);

    expect(createdUser?.email).toBe('enzo@attus.com');
    expect(createdUser?.cpf).toBe('100.000.013-33');
    expect(response?.total).toBe(1);
  });

  it('rejects duplicated identity data', async () => {
    let errorMessage = '';

    service
      .saveUser({
        nome: 'Teste Duplicado',
        email: 'giana@attornatus.com.br',
        cpf: '100.000.013-33',
        telefone: '(11) 98888-0000',
        tipoTelefone: 'CELULAR',
      })
      .subscribe({
        error: (error: Error) => {
          errorMessage = error.message;
        },
      });

    await waitForDelay(320);

    expect(errorMessage).toContain('mesmo e-mail ou CPF');
  });
});
