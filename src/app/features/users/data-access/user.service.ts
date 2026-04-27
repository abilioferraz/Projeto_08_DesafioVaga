import { Injectable, signal } from '@angular/core';
import { defer, delay, Observable, of, throwError } from 'rxjs';
import { PaginatedResponse } from '../../../core/models/pagination.model';
import {
  compactWhitespace,
  formatCpf,
  formatPhone,
  normalizeSearchTerm,
  onlyDigits,
} from '../../../shared/utils/string.utils';
import { MOCK_USERS } from './mock-users.data';
import { SaveUserPayload, User, UsersQueryParams } from './user.models';

const REQUEST_DELAY_MS = 450;
const SAVE_DELAY_MS = 300;
const FAILURE_TRIGGER = '__error__';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly users = signal<readonly User[]>(MOCK_USERS);

  getUsers(params: UsersQueryParams): Observable<PaginatedResponse<User>> {
    return defer(() => {
      const normalizedSearch = normalizeSearchTerm(params.search);

      if (normalizedSearch === FAILURE_TRIGGER) {
        return throwError(
          () => new Error('Falha simulada para validar o estado de erro da listagem.'),
        );
      }

      const sortedUsers = [...this.users()].sort((left, right) =>
        left.nome.localeCompare(right.nome, 'pt-BR'),
      );

      const filteredUsers = normalizedSearch
        ? sortedUsers.filter((user) =>
            normalizeSearchTerm(user.nome).includes(normalizedSearch),
          )
        : sortedUsers;

      const startIndex = params.pageIndex * params.pageSize;
      const items = filteredUsers.slice(startIndex, startIndex + params.pageSize);

      return of({
        items,
        total: filteredUsers.length,
        pageIndex: params.pageIndex,
        pageSize: params.pageSize,
      });
    }).pipe(delay(REQUEST_DELAY_MS));
  }

  saveUser(payload: SaveUserPayload): Observable<User> {
    return defer(() => {
      const normalizedPayload = this.normalizePayload(payload);
      const currentUsers = [...this.users()];

      const hasDuplicatedIdentity = currentUsers.some((user) => {
        const isSameEntity = user.id === payload.id;
        const sameEmail = user.email.toLowerCase() === normalizedPayload.email.toLowerCase();
        const sameCpf = onlyDigits(user.cpf) === onlyDigits(normalizedPayload.cpf);
        return !isSameEntity && (sameEmail || sameCpf);
      });

      if (hasDuplicatedIdentity) {
        return throwError(
          () => new Error('Ja existe um usuario com o mesmo e-mail ou CPF cadastrado.'),
        );
      }

      if (payload.id) {
        const userIndex = currentUsers.findIndex((user) => user.id === payload.id);

        if (userIndex === -1) {
          return throwError(() => new Error('Usuario nao encontrado para edicao.'));
        }

        const updatedUser: User = {
          ...currentUsers[userIndex],
          ...normalizedPayload,
          updatedAt: new Date().toISOString(),
        };

        currentUsers[userIndex] = updatedUser;
        this.users.set(currentUsers);
        return of(updatedUser);
      }

      const timestamp = new Date().toISOString();
      const createdUser: User = {
        id: crypto.randomUUID(),
        ...normalizedPayload,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      this.users.set([createdUser, ...currentUsers]);
      return of(createdUser);
    }).pipe(delay(SAVE_DELAY_MS));
  }

  private normalizePayload(payload: SaveUserPayload): Omit<User, 'id' | 'createdAt' | 'updatedAt'> {
    return {
      nome: compactWhitespace(payload.nome),
      email: compactWhitespace(payload.email).toLowerCase(),
      cpf: formatCpf(payload.cpf),
      telefone: formatPhone(payload.telefone),
      tipoTelefone: payload.tipoTelefone,
    };
  }
}
