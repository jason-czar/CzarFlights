export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";

export interface Booking {
  id: string;
  userId: string;
  flightId: string;

  // Flight details (snapshot at time of booking)
  departureAirport: {
    code: string;
    name: string;
    city: string;
  };
  arrivalAirport: {
    code: string;
    name: string;
    city: string;
  };
  departureDate: string;
  departureTime: string;
  aircraftType: string;
  operator: string;
  price: number;

  // Passenger details
  passengerName: string;
  passengerEmail: string;
  passengerPhone: string;
  numberOfPassengers: number;
  specialRequests?: string;

  // Booking metadata
  status: BookingStatus;
  bookingDate: string;
  confirmationNumber?: string;

  // Terms
  termsAccepted: boolean;
}
