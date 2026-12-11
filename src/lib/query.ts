export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export interface SortParams {
  sortBy: string;
  sortOrder: "asc" | "desc";
}

export function parsePagination(searchParams: URLSearchParams, maxLimit = 50): PaginationParams {
  const rawPage = Number(searchParams.get("page") ?? "1");
  const rawLimit = Number(searchParams.get("limit") ?? "12");

  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(Math.floor(rawLimit), maxLimit) : 12;

  return { page, limit, skip: (page - 1) * limit };
}

export function parseSort(
  searchParams: URLSearchParams,
  allowedFields: readonly string[],
  defaultField = "createdAt"
): SortParams {
  const requestedField = searchParams.get("sortBy") ?? defaultField;
  const sortBy = allowedFields.includes(requestedField) ? requestedField : defaultField;
  const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";
  return { sortBy, sortOrder };
}
