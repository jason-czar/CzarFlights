export interface Airport {
  code: string;
  name: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
}

export interface EmptyLeg {
  id: string;
  departureAirport: Airport;
  arrivalAirport: Airport;
  departureDate: string;
  departureTime: string;
  estimatedDuration: string;
  aircraftType: string;
  aircraftModel: string;
  aircraftImageUrl?: string;
  seatingCapacity: number;
  operator: string;
  operatorPhone?: string;
  operatorEmail?: string;
  price: number;
  availableSeats: number;
  amenities: string[];
  status: "available" | "pending" | "booked";
}
