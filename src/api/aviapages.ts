import { AviapagesAvailability, AviapagesListResponse, AviapagesAirport } from "../types/aviapages";

const API_BASE_URL = "https://dir.aviapages.com/api";
const API_KEY = process.env.EXPO_PUBLIC_AVIAPAGES_API_KEY;
const ACCOUNT_ID = process.env.EXPO_PUBLIC_AVIAPAGES_ACCOUNT_ID;

interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

/**
 * Helper to convert Date to UTC ISO string (YYYY-MM-DDTHH:mm)
 */
export const toUTCISO = (date: Date): string => {
  const utcDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return utcDate.toISOString().slice(0, 16);
};

/**
 * Retry helper with exponential backoff
 */
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxAttempts: number = 3,
  baseDelay: number = 500
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Don't retry on client errors (4xx except 429)
      if (lastError.message.includes("status 4") && !lastError.message.includes("429")) {
        throw lastError;
      }

      // If this was the last attempt, throw
      if (attempt === maxAttempts - 1) {
        throw lastError;
      }

      // Calculate delay with exponential backoff: 500ms, 1500ms, 3500ms
      const delay = baseDelay * Math.pow(3, attempt);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError!;
}

class AviapagesClient {
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  private async request<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
    const { params, ...fetchOptions } = options;

    return retryWithBackoff(async () => {
      // Build query string
      let url = `${this.baseUrl}${endpoint}`;
      if (params) {
        const queryParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            queryParams.append(key, String(value));
          }
        });
        const queryString = queryParams.toString();
        if (queryString) {
          url += `?${queryString}`;
        }
      }

      const headers: Record<string, string> = {
        "Accept": "*/*",
        "accept": "application/json",
        "Authorization": `Token ${this.apiKey}`,
        ...((fetchOptions.headers as Record<string, string>) || {}),
      };

      const response = await fetch(url, {
        ...fetchOptions,
        headers,
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error("API rate limit exceeded. Please try again later.");
        }
        const errorText = await response.text();
        throw new Error(`API request failed with status ${response.status}: ${errorText}`);
      }

      return await response.json();
    });
  }

  /**
   * Get list of available empty leg flights (availabilities)
   * @param params.from_date_utc - UTC ISO datetime (YYYY-MM-DDTHH:mm) - REQUIRED
   * @param params.to_date_utc - UTC ISO datetime (YYYY-MM-DDTHH:mm) - REQUIRED
   * @param params.departure_airport - ICAO or IATA code (optional)
   * @param params.arrival_airport - ICAO or IATA code (optional)
   * @param params.price_min - Minimum price filter (optional)
   * @param params.price_max - Maximum price filter (optional)
   * @param params.registration - Aircraft registration filter (optional)
   * @param params.limit - Results per page (optional)
   * @param params.offset - Pagination offset (optional)
   */
  async getAvailabilities(params: {
    from_date_utc: string; // REQUIRED: UTC ISO datetime (YYYY-MM-DDTHH:mm)
    to_date_utc: string; // REQUIRED: UTC ISO datetime (YYYY-MM-DDTHH:mm)
    departure_airport?: string; // ICAO or IATA code
    arrival_airport?: string; // ICAO or IATA code
    price_min?: number;
    price_max?: number;
    registration?: string;
    limit?: number;
    offset?: number;
  }): Promise<AviapagesListResponse<AviapagesAvailability>> {
    // Validate date order
    if (new Date(params.from_date_utc) >= new Date(params.to_date_utc)) {
      throw new Error("from_date_utc must be before to_date_utc");
    }

    return this.request<AviapagesListResponse<AviapagesAvailability>>(
      "/availabilities/",
      { params }
    );
  }

  /**
   * Get a single availability by ID
   */
  async getAvailability(id: number): Promise<AviapagesAvailability> {
    return this.request<AviapagesAvailability>(`/availabilities/${id}/`);
  }

  /**
   * Search for airports by name, code, or location
   */
  async searchAirports(params?: {
    search?: string; // Search by name or code
    country?: string;
    limit?: number;
    offset?: number;
  }): Promise<AviapagesListResponse<AviapagesAirport>> {
    return this.request<AviapagesListResponse<AviapagesAirport>>(
      "/airports/",
      { params }
    );
  }

  /**
   * Get airport by ID
   */
  async getAirport(id: number): Promise<AviapagesAirport> {
    return this.request<AviapagesAirport>(`/airports/${id}/`);
  }

  /**
   * Get all availabilities with pagination handling
   */
  async getAllAvailabilities(params: Parameters<typeof this.getAvailabilities>[0]): Promise<AviapagesAvailability[]> {
    const allResults: AviapagesAvailability[] = [];
    let nextUrl: string | null = null;
    let isFirstRequest = true;

    do {
      const response: AviapagesListResponse<AviapagesAvailability> = isFirstRequest
        ? await this.getAvailabilities({ ...params, limit: 100 })
        : await this.request<AviapagesListResponse<AviapagesAvailability>>(
            nextUrl!.replace(this.baseUrl, "")
          );

      allResults.push(...response.results);
      nextUrl = response.next;
      isFirstRequest = false;
    } while (nextUrl);

    return allResults;
  }
}

// Export singleton instance
export const aviapagesClient = new AviapagesClient(API_BASE_URL, API_KEY || "");

// Export for testing or custom instances
export { AviapagesClient };
