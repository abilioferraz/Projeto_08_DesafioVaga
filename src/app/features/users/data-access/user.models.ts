import { PaginationParams } from '../../../core/models/pagination.model';
import { SelectOption } from '../../../shared/models/option.model';

export type PhoneType = 'CELULAR' | 'RESIDENCIAL' | 'COMERCIAL';

export interface User {
  readonly id: string;
  readonly nome: string;
  readonly email: string;
  readonly cpf: string;
  readonly telefone: string;
  readonly tipoTelefone: PhoneType;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface UsersQueryParams extends PaginationParams {
  readonly search: string;
}

export interface SaveUserPayload {
  readonly id?: string;
  readonly nome: string;
  readonly email: string;
  readonly cpf: string;
  readonly telefone: string;
  readonly tipoTelefone: PhoneType;
}

export interface UserFormDialogData {
  readonly mode: 'create' | 'edit';
  readonly user?: User;
}

export const PHONE_TYPE_OPTIONS = [
  { label: 'Celular', value: 'CELULAR' },
  { label: 'Residencial', value: 'RESIDENCIAL' },
  { label: 'Comercial', value: 'COMERCIAL' },
] as const satisfies readonly SelectOption<PhoneType>[];
