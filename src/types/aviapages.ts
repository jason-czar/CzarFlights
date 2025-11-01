// Aviapages API Types
export interface AviapagesAirport {
  id: number;
  name: string;
  icao_code: string;
  iata_code: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface AviapagesAvailability {
  id: number;
  registration: string;
  aircraft_type?: string;
  departure_airport: AviapagesAirport;
  arrival_airport: AviapagesAirport;
  departure_date: string;
  departure_time?: string;
  arrival_date?: string;
  arrival_time?: string;
  price?: number;
  currency?: string;
  seats?: number;
  comments?: string;
  created_at: string;
  updated_at: string;
}

export interface AviapagesAircraftType {
  id: number;
  name: string;
  manufacturer: string;
  category: string;
  seats_min: number;
  seats_max: number;
  luggage_volume?: number;
  range?: number;
}

export interface AviapagesListResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
