import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Booking, BookingStatus } from "../types/booking";
import { EmptyLeg } from "../types/flight";

interface BookingState {
  bookings: Booking[];
  isLoading: boolean;

  // Actions
  createBooking: (flight: EmptyLeg, passengerDetails: {
    passengerName: string;
    passengerEmail: string;
    passengerPhone: string;
    numberOfPassengers: number;
    specialRequests?: string;
  }) => Promise<Booking>;
  getBookingById: (id: string) => Booking | undefined;
  getUserBookings: (userId: string) => Booking[];
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  cancelBooking: (bookingId: string) => void;
  clearBookings: () => void;
}

// Generate a random confirmation number
function generateConfirmationNumber(): string {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const numbers = "0123456789";
  let code = "";

  // Generate format: ABC123
  for (let i = 0; i < 3; i++) {
    code += letters.charAt(Math.floor(Math.random() * letters.length));
  }
  for (let i = 0; i < 3; i++) {
    code += numbers.charAt(Math.floor(Math.random() * numbers.length));
  }

  return code;
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      bookings: [],
      isLoading: false,

      createBooking: async (flight: EmptyLeg, passengerDetails) => {
        set({ isLoading: true });

        try {
          // Simulate API call delay
          await new Promise(resolve => setTimeout(resolve, 1500));

          const booking: Booking = {
            id: `booking-${Date.now()}`,
            userId: "current-user", // This will be replaced with actual user ID from auth
            flightId: flight.id,

            // Snapshot of flight details
            departureAirport: {
              code: flight.departureAirport.code,
              name: flight.departureAirport.name,
              city: flight.departureAirport.city,
            },
            arrivalAirport: {
              code: flight.arrivalAirport.code,
              name: flight.arrivalAirport.name,
              city: flight.arrivalAirport.city,
            },
            departureDate: flight.departureDate,
            departureTime: flight.departureTime,
            aircraftType: flight.aircraftType,
            operator: flight.operator,
            price: flight.price,

            // Passenger details
            ...passengerDetails,

            // Metadata
            status: "pending",
            bookingDate: new Date().toISOString(),
            confirmationNumber: generateConfirmationNumber(),
            termsAccepted: true,
          };

          set((state) => ({
            bookings: [booking, ...state.bookings],
            isLoading: false,
          }));

          return booking;
        } catch (error) {
          set({ isLoading: false });
          throw new Error("Failed to create booking. Please try again.");
        }
      },

      getBookingById: (id: string) => {
        return get().bookings.find((b) => b.id === id);
      },

      getUserBookings: (userId: string) => {
        return get().bookings.filter((b) => b.userId === userId);
      },

      updateBookingStatus: (bookingId: string, status: BookingStatus) => {
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === bookingId ? { ...b, status } : b
          ),
        }));
      },

      cancelBooking: (bookingId: string) => {
        set((state) => ({
          bookings: state.bookings.map((b) =>
            b.id === bookingId ? { ...b, status: "cancelled" as BookingStatus } : b
          ),
        }));
      },

      clearBookings: () => {
        set({ bookings: [] });
      },
    }),
    {
      name: "booking-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
