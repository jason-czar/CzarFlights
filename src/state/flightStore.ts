import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { EmptyLeg } from "../types/flight";
import { generateMockEmptyLegs } from "../utils/mockData";
import { fetchAviapagesEmptyLegs } from "../utils/aviapagesMapper";
import { canMakeApiCall, trackApiCall } from "../utils/apiUsageTracker";

interface FlightState {
  emptyLegs: EmptyLeg[];
  filteredLegs: EmptyLeg[];
  selectedFlight: EmptyLeg | null;
  searchQuery: string;
  selectedDate: string | null;
  dateFrom: string | null;
  dateTo: string | null;
  minPrice: number;
  maxPrice: number;
  selectedAircraftTypes: string[];
  selectedOperators: string[];
  minPassengers: number;
  maxPassengers: number;
  isLoading: boolean;
  error: string | null;
  lastUpdated: number | null;
  lastRateLimitError: number | null;
  useApiData: boolean;

  // Actions
  loadFlights: () => Promise<void>;
  refreshFlights: () => Promise<void>;
  setSelectedFlight: (flight: EmptyLeg | null) => void;
  setSearchQuery: (query: string) => void;
  setSelectedDate: (date: string | null) => void;
  setDateRange: (from: string | null, to: string | null) => void;
  setPriceRange: (min: number, max: number) => void;
  setAircraftTypes: (types: string[]) => void;
  setOperators: (operators: string[]) => void;
  setPassengerRange: (min: number, max: number) => void;
  applyFilters: () => void;
  resetFilters: () => void;
  toggleDataSource: () => void;
  getUniqueOperators: () => string[];
}

export const useFlightStore = create<FlightState>()(
  persist(
    (set, get) => ({
      emptyLegs: [],
      filteredLegs: [],
      selectedFlight: null,
      searchQuery: "",
      selectedDate: null,
      dateFrom: null,
      dateTo: null,
      minPrice: 0,
      maxPrice: 100000,
      selectedAircraftTypes: [],
      selectedOperators: [],
      minPassengers: 1,
      maxPassengers: 20,
      isLoading: false,
      error: null,
      lastUpdated: null,
      lastRateLimitError: null,
      useApiData: true,

      loadFlights: async () => {
        const state = get();

        // Don't reload if we have recent data (less than 4 hours old)
        // This prevents excessive API usage - with Tier1 limit of 3000/month,
        // we can only make ~100 calls per day or ~4 calls per hour
        if (state.emptyLegs.length > 0 && state.lastUpdated) {
          const fourHours = 4 * 60 * 60 * 1000;
          if (Date.now() - state.lastUpdated < fourHours) {
            console.log("Using cached data (less than 4 hours old)");
            return;
          }
        }

        // If we recently hit a rate limit, don't try again for 30 minutes
        if (state.lastRateLimitError) {
          const thirtyMinutes = 30 * 60 * 1000;
          if (Date.now() - state.lastRateLimitError < thirtyMinutes) {
            console.log("Skipping API call due to recent rate limit");
            // Just use existing data or mock data
            if (state.emptyLegs.length === 0) {
              const flights = generateMockEmptyLegs();
              set({
                emptyLegs: flights,
                filteredLegs: flights,
                error: "API rate limit reached. Using sample data.",
              });
              get().applyFilters();
            }
            return;
          }
        }

        // Check API usage limits before making call
        const usageCheck = await canMakeApiCall("emptyLeg");
        if (!usageCheck.allowed) {
          console.warn(
            `Monthly API limit reached for emptyLeg endpoint (${usageCheck.usage}/${usageCheck.limit})`
          );
          // Use existing data or mock data
          if (state.emptyLegs.length === 0) {
            const flights = generateMockEmptyLegs();
            set({
              emptyLegs: flights,
              filteredLegs: flights,
              error: "Monthly API limit reached. Using sample data.",
            });
            get().applyFilters();
          } else {
            set({
              error: `Monthly API limit reached (${usageCheck.usage}/${usageCheck.limit}). Using cached data.`,
            });
          }
          return;
        }

        // Warn if approaching limit
        if (usageCheck.warningLevel === "yellow") {
          console.log(
            `⚠️ API usage at ${Math.round(usageCheck.percentage * 100)}% (${usageCheck.usage}/${usageCheck.limit})`
          );
        }

        await get().refreshFlights();
      },

      refreshFlights: async () => {
        set({ isLoading: true, error: null });

        try {
          let flights: EmptyLeg[];

          if (get().useApiData) {
            // Try to fetch from Aviapages API
            try {
              flights = await fetchAviapagesEmptyLegs();

              // Track successful API call
              await trackApiCall("emptyLeg");

              // If no results from API, fall back to mock data
              if (flights.length === 0) {
                console.log("No flights from API, using mock data");
                flights = generateMockEmptyLegs();
              }

              // Clear rate limit error on successful fetch
              set({ lastRateLimitError: null });
            } catch (apiError) {
              // Use console.warn instead of console.error to avoid triggering error overlays
              const errorMessage = apiError instanceof Error ? apiError.message : "Unknown error";
              console.warn("API error, falling back to mock data:", errorMessage);

              flights = generateMockEmptyLegs();

              // Set a user-friendly error message based on the error type
              let userMessage = "Unable to load live data. Showing sample flights.";
              if (errorMessage.includes("rate limit")) {
                userMessage = "API rate limit reached. Using sample data for 30 minutes.";
                // Track when we hit the rate limit
                set({ lastRateLimitError: Date.now() });
              } else if (errorMessage.includes("network")) {
                userMessage = "Network error. Showing sample flights.";
              }

              set({
                error: userMessage,
              });
            }
          } else {
            // Use mock data
            flights = generateMockEmptyLegs();
          }

          set({
            emptyLegs: flights,
            filteredLegs: flights,
            isLoading: false,
            lastUpdated: Date.now(),
          });

          get().applyFilters();
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "Failed to load flights";
          console.warn("Error in refreshFlights:", errorMessage);
          set({
            error: errorMessage,
            isLoading: false,
            emptyLegs: generateMockEmptyLegs(),
          });
          get().applyFilters();
        }
      },

      setSelectedFlight: (flight) => set({ selectedFlight: flight }),

      setSearchQuery: (query) => {
        set({ searchQuery: query });
        get().applyFilters();
      },

      setSelectedDate: (date) => {
        set({ selectedDate: date });
        get().applyFilters();
      },

      setDateRange: (from, to) => {
        set({ dateFrom: from, dateTo: to });
        get().applyFilters();
      },

      setPriceRange: (min, max) => {
        set({ minPrice: min, maxPrice: max });
        get().applyFilters();
      },

      setAircraftTypes: (types) => {
        set({ selectedAircraftTypes: types });
        get().applyFilters();
      },

      setOperators: (operators) => {
        set({ selectedOperators: operators });
        get().applyFilters();
      },

      setPassengerRange: (min, max) => {
        set({ minPassengers: min, maxPassengers: max });
        get().applyFilters();
      },

      getUniqueOperators: () => {
        const operators = get().emptyLegs.map((leg) => leg.operator);
        return Array.from(new Set(operators)).sort();
      },

      applyFilters: () => {
        const {
          emptyLegs,
          searchQuery,
          selectedDate,
          dateFrom,
          dateTo,
          minPrice,
          maxPrice,
          selectedAircraftTypes,
          selectedOperators,
          minPassengers,
          maxPassengers
        } = get();

        let filtered = emptyLegs.filter((leg) => {
          // Search filter
          if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const matchesSearch =
              leg.departureAirport.code.toLowerCase().includes(query) ||
              leg.departureAirport.city.toLowerCase().includes(query) ||
              leg.arrivalAirport.code.toLowerCase().includes(query) ||
              leg.arrivalAirport.city.toLowerCase().includes(query) ||
              leg.operator.toLowerCase().includes(query);

            if (!matchesSearch) return false;
          }

          // Date filter (single date for calendar)
          if (selectedDate && leg.departureDate !== selectedDate) {
            return false;
          }

          // Date range filter
          if (dateFrom && leg.departureDate < dateFrom) {
            return false;
          }
          if (dateTo && leg.departureDate > dateTo) {
            return false;
          }

          // Price filter
          if (leg.price < minPrice || leg.price > maxPrice) {
            return false;
          }

          // Aircraft type filter
          if (selectedAircraftTypes.length > 0 && !selectedAircraftTypes.includes(leg.aircraftType)) {
            return false;
          }

          // Operator filter
          if (selectedOperators.length > 0 && !selectedOperators.includes(leg.operator)) {
            return false;
          }

          // Passenger capacity filter
          if (leg.seatingCapacity < minPassengers || leg.seatingCapacity > maxPassengers) {
            return false;
          }

          return true;
        });

        set({ filteredLegs: filtered });
      },

      resetFilters: () => {
        set({
          searchQuery: "",
          selectedDate: null,
          dateFrom: null,
          dateTo: null,
          minPrice: 0,
          maxPrice: 100000,
          selectedAircraftTypes: [],
          selectedOperators: [],
          minPassengers: 1,
          maxPassengers: 20,
        });
        get().applyFilters();
      },

      toggleDataSource: () => {
        set({ useApiData: !get().useApiData });
        get().refreshFlights();
      },
    }),
    {
      name: "flight-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        emptyLegs: state.emptyLegs,
        lastUpdated: state.lastUpdated,
        useApiData: state.useApiData,
      }),
    }
  )
);
