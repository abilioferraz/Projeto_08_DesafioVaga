export interface PaginationParams {
  readonly pageIndex: number;
  readonly pageSize: number;
}

export interface PaginatedResponse<T> extends PaginationParams {
  readonly items: readonly T[];
  readonly total: number;
}
