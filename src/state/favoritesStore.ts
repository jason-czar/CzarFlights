import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { EmptyLeg } from "../types/flight";

interface FavoritesState {
  favoriteFlightIds: string[];

  // Actions
  addFavorite: (flightId: string) => void;
  removeFavorite: (flightId: string) => void;
  isFavorite: (flightId: string) => boolean;
  toggleFavorite: (flightId: string) => void;
  clearFavorites: () => void;
  getFavoriteFlights: (allFlights: EmptyLeg[]) => EmptyLeg[];
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favoriteFlightIds: [],

      addFavorite: (flightId: string) => {
        set((state) => ({
          favoriteFlightIds: [...new Set([...state.favoriteFlightIds, flightId])],
        }));
      },

      removeFavorite: (flightId: string) => {
        set((state) => ({
          favoriteFlightIds: state.favoriteFlightIds.filter((id) => id !== flightId),
        }));
      },

      isFavorite: (flightId: string) => {
        return get().favoriteFlightIds.includes(flightId);
      },

      toggleFavorite: (flightId: string) => {
        const isFav = get().isFavorite(flightId);
        if (isFav) {
          get().removeFavorite(flightId);
        } else {
          get().addFavorite(flightId);
        }
      },

      clearFavorites: () => {
        set({ favoriteFlightIds: [] });
      },

      getFavoriteFlights: (allFlights: EmptyLeg[]) => {
        const favoriteIds = get().favoriteFlightIds;
        return allFlights.filter((flight) => favoriteIds.includes(flight.id));
      },
    }),
    {
      name: "favorites-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
