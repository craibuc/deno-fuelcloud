/**
 * FuelCloud API configuration object
 *
 * This object holds the API connection details and authentication tokens.
 * The access_token and refresh_token will be automatically updated when
 * tokens are refreshed.
 */
export type CFuelcloud = {
  /** Base URI of the FuelCloud API (e.g., "https://api.fuelcloud.com/rest") */
  base_uri: string;
  /** API version (e.g., "/v1.0") */
  version: string;
  /** Refresh token for obtaining new access tokens (valid for 90 days) */
  refresh_token: string;
  /** Access token for API authentication (includes "Bearer " prefix, valid for 30 minutes) */
  access_token: string;
  /** Expiration timestamp for the current access token */
  expires_at: Date;
};

/**
 * Available FuelCloud API endpoints
 */
type Endpoint = 'driver' | 'product' | 'site' | 'tank' | 'timezones' | 'transaction' | 'vehicle';

/**
 * Generic paginated response structure returned by FuelCloud API endpoints
 *
 * @template T - The type of data items in the response array
 */
export type PaginatedResponse<T> = {
  /** Array of data items for the current page */
  data: T[];
  /** Pagination metadata */
  meta: {
    /** URL to the previous page, or null if on first page */
    previous: string | null;
    /** Total number of items across all pages */
    total: number;
    /** Number of items per page */
    per_page: number;
    /** URL to the next page, or null if on last page */
    next: string | null;
  };
};

/**
 * Token response structure returned by the refresh token endpoint
 */
export type TokenResponse = {
  /** New JWT access token (valid for 30 minutes) */
  access_token: string;
  /** New refresh token (valid for 90 days) */
  refresh_token: string;
  /** Token type (always "Bearer") */
  type: "Bearer";
  /** Number of seconds until the access token expires (typically 1800) */
  expires_in: number;
};

/**
 * Refresh API token
 *
 * Access tokens can be refreshed by calling the Refresh Token endpoint.
 * If the refresh token is valid, the response will include a new 30-minute JWT access token
 * and a new refresh token valid for 90 days.
 *
 * Rate limit: 400 reqs/min (returns 429 Too Many Requests if exceeded)
 *
 * @param fuelcloud - FuelCloud configuration (will be updated with new tokens)
 * @returns A new access token and refresh token pair
 * @throws Error if the refresh token is invalid or expired
 */
export async function refreshToken(
  fuelcloud: CFuelcloud
): Promise<TokenResponse> {
  
  console.info(`INFO: GET /refresh-token`);

  if (!fuelcloud.refresh_token) {
    throw new Error("No refresh token available");
  }

  const url = `${fuelcloud.base_uri}/refresh-token/${fuelcloud.refresh_token}`;
  console.info(`INFO: url: ${url}`);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });

  if (!response.ok) {
    const statusText = response.statusText || "Unknown error";
    throw new Error(
      `Failed to refresh token: ${response.status} ${statusText}`
    );
  }

  const data = await response.json() as TokenResponse;

  // Update the fuelcloud object with new tokens
  fuelcloud.access_token = data.access_token;
  fuelcloud.refresh_token = data.refresh_token;
  fuelcloud.expires_at = new Date(Date.now() + (data.expires_in * 1000));

  return data;
}

/**
 * Fetch a single page from any FuelCloud API endpoint
 *
 * Automatically handles token refresh if the access token is expired or about to expire.
 * Returns paginated data with metadata including links to next/previous pages.
 *
 * @template T - The type of data items returned in the response
 * @param fuelcloud - FuelCloud configuration object (may be updated if token is refreshed)
 * @param endpoint - The API endpoint to fetch from (e.g., 'driver', 'vehicle', 'transaction')
 * @param params - Optional query parameters for filtering and sorting (e.g., { "filter[status]": 1 })
 * @param pageNumber - The page number to fetch (default: 1)
 * @returns A promise resolving to a paginated response with data array and metadata
 * @throws Error if the request fails (includes status code and error details)
 *
 * @example
 * ```ts
 * const page1 = await fetchPage<Vehicle>(fuelcloud, 'vehicle', { "filter[status]": 1 }, 1);
 * console.log(page1.data); // Array of vehicles
 * console.log(page1.meta.total); // Total count
 * ```
 */
export async function fetchPage<T>(
  fuelcloud: CFuelcloud,
  endpoint: Endpoint,
  params: Record<string, string | number> = {},
  pageNumber = 1
): Promise<PaginatedResponse<T>> {

  console.info(`INFO: GET /${endpoint} page: ${pageNumber}`)

  const TEN_SECONDS = 10 * 1000;
  // Refresh token if expired or about to expire in 10 seconds
  if (Date.now() + TEN_SECONDS > fuelcloud.expires_at.getTime()) {
    console.info("INFO: Access token expired, refreshing...");
    await refreshToken(fuelcloud);
  }
  
  const url = new URL(`${fuelcloud.base_uri}/${fuelcloud.version}/${endpoint}`);
  console.info(`INFO: url: ${url}`);

  Object.entries(params).forEach(([k, v]) => url.searchParams.append(k, v.toString()));
  url.searchParams.append("page[number]", pageNumber.toString());

  const response = await fetch(url, {
    headers: {
      // the word 'Bearer ' is included in the access_token
      Authorization: fuelcloud.access_token,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const statusText = response.statusText || "Unknown error";
    let errorMessage = `Failed to fetch ${endpoint} page ${pageNumber}: ${response.status} ${statusText}`;

    // Try to get more details from the response body
    try {
      const errorBody = await response.text();
      if (errorBody) {
        errorMessage += ` - ${errorBody}`;
      }
    } catch {
      // Ignore if we can't read the error body
    }

    throw new Error(errorMessage);
  }

  return response.json() as Promise<PaginatedResponse<T>>;
}

/**
 * Fetch all pages from a FuelCloud API endpoint
 *
 * Automatically iterates through all available pages until there are no more results.
 * This is useful for retrieving complete datasets without manual pagination handling.
 * Note: For large datasets, this may take significant time and memory.
 *
 * @template T - The type of data items returned
 * @param fuelcloud - FuelCloud configuration object (may be updated if token is refreshed)
 * @param endpoint - The API endpoint to fetch from (e.g., 'driver', 'vehicle', 'transaction')
 * @param params - Optional query parameters for filtering and sorting (e.g., { "filter[status]": 1 })
 * @returns A promise resolving to an array of all items from all pages
 * @throws Error if any request fails (includes status code and error details)
 *
 * @example
 * ```ts
 * const allVehicles = await fetchAllPages<Vehicle>(fuelcloud, 'vehicle', { "filter[status]": 1 });
 * console.log(`Total vehicles: ${allVehicles.length}`);
 * ```
 */
export async function fetchAllPages<T>(
  fuelcloud: CFuelcloud,
  endpoint: Endpoint,
  params: Record<string, string | number> = {}
): Promise<T[]> {
  let all: T[] = [];
  let page = 1;

  while (true) {
    const res = await fetchPage<T>(fuelcloud, endpoint, params, page);
    all.push(...res.data);

    if (!res.meta.next) break;
    page++;
  }

  return all;
}

/**
 * Fetch a single item by searching for a specific field value
 *
 * Iterates through pages until it finds an item where the specified field matches the given value.
 * Returns the first matching item found, or null if no match exists.
 * This is useful for finding items by unique identifiers like codes or IDs.
 *
 * @template T - The type of data items to search through
 * @param fuelcloud - FuelCloud configuration object (may be updated if token is refreshed)
 * @param endpoint - The API endpoint to search in (e.g., 'driver', 'vehicle', 'transaction')
 * @param field - The field name to search by (must be a valid key of T)
 * @param value - The value to match against the field
 * @param params - Optional query parameters for filtering and sorting (e.g., { "filter[status]": 1 })
 * @returns A promise resolving to the matching item, or null if not found
 * @throws Error if any request fails (includes status code and error details)
 *
 * @example
 * ```ts
 * const vehicle = await fetchItemByField<Vehicle>(
 *   fuelcloud,
 *   'vehicle',
 *   'code',
 *   'PRZ3049',
 *   { "filter[status]": 1 }
 * );
 * if (vehicle) {
 *   console.log(`Found vehicle: ${vehicle.code}`);
 * }
 * ```
 */
export async function fetchItemByField<T>(
  fuelcloud: CFuelcloud,
  endpoint: Endpoint,
  field: keyof T,
  value: T[keyof T],
  params: Record<string, string | number> = {}
): Promise<T | null> {
  let page = 1;

  while (true) {
    const res = await fetchPage<T>(fuelcloud, endpoint, params, page);
    const item = res.data.find(obj => obj[field] === value);
    if (item) return item;

    if (!res.meta.next) break;
    page++;
  }

  return null;
}
