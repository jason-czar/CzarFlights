import { AviapagesAvailability, AviapagesAirport } from "../types/aviapages";
import { EmptyLeg, Airport } from "../types/flight";
import { format, parseISO, addHours } from "date-fns";
import { aviapagesClient, toUTCISO } from "../api/aviapages";

/**
 * Map Aviapages airport data to app Airport type
 */
export function mapAviapagesAirport(airport: AviapagesAirport | null | undefined): Airport | null {
  if (!airport || !airport.name || !airport.city) {
    return null;
  }

  return {
    code: airport.iata_code || airport.icao_code || "N/A",
    name: airport.name,
    city: airport.city,
    state: airport.country || "N/A",
    latitude: airport.latitude || 0,
    longitude: airport.longitude || 0,
  };
}

/**
 * Get aircraft image URL based on aircraft type
 */
function getAircraftImageUrl(aircraftType: string): string {
  const images = {
    "Light Jet": [
      "https://images.unsplash.com/photo-1540962351504-03099e0a754b?w=800&q=80",
      "https://images.unsplash.com/photo-1474302770737-173ee21bab63?w=800&q=80",
      "https://images.unsplash.com/photo-1583792564149-cbf5e6cda436?w=800&q=80"
    ],
    "Midsize Jet": [
      "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80",
      "https://images.unsplash.com/photo-1520869562399-e772f042f422?w=800&q=80",
      "https://images.unsplash.com/photo-1542361345-89e58247f2d5?w=800&q=80"
    ],
    "Super Midsize": [
      "https://images.unsplash.com/photo-1540962351504-03099e0a754b?w=800&q=80",
      "https://images.unsplash.com/photo-1583792564149-cbf5e6cda436?w=800&q=80",
      "https://images.unsplash.com/photo-1474302770737-173ee21bab63?w=800&q=80"
    ],
    "Heavy Jet": [
      "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80",
      "https://images.unsplash.com/photo-1520869562399-e772f042f422?w=800&q=80",
      "https://images.unsplash.com/photo-1542361345-89e58247f2d5?w=800&q=80"
    ]
  };

  const typeImages = images[aircraftType as keyof typeof images] || images["Light Jet"];
  // Use registration or ID to deterministically select an image
  return typeImages[0];
}

/**
 * Estimate aircraft category based on registration and seats
 */
function estimateAircraftCategory(seats?: number, registration?: string): {
  type: string;
  model: string;
  capacity: number;
} {
  const seatCount = seats || 8;

  if (seatCount <= 8) {
    return {
      type: "Light Jet",
      model: registration || "Light Jet",
      capacity: seatCount,
    };
  } else if (seatCount <= 9) {
    return {
      type: "Midsize Jet",
      model: registration || "Midsize Jet",
      capacity: seatCount,
    };
  } else if (seatCount <= 12) {
    return {
      type: "Super Midsize",
      model: registration || "Super Midsize Jet",
      capacity: seatCount,
    };
  } else {
    return {
      type: "Heavy Jet",
      model: registration || "Heavy Jet",
      capacity: seatCount,
    };
  }
}

/**
 * Calculate estimated flight duration based on distance
 */
function calculateDuration(from: Airport, to: Airport): string {
  const R = 6371; // Earth's radius in km
  const dLat = ((to.latitude - from.latitude) * Math.PI) / 180;
  const dLon = ((to.longitude - from.longitude) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((from.latitude * Math.PI) / 180) *
      Math.cos((to.latitude * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  // Average jet speed ~800 km/h
  const hours = Math.floor(distance / 800);
  const minutes = Math.round(((distance / 800) - hours) * 60);

  return `${hours}h ${minutes}m`;
}

/**
 * Map Aviapages availability to app EmptyLeg type
 * Returns null if critical data is missing
 */
export function mapAviapagesAvailability(availability: AviapagesAvailability): EmptyLeg | null {
  // Validate that we have the required airport data
  const departureAirport = mapAviapagesAirport(availability.departure_airport);
  const arrivalAirport = mapAviapagesAirport(availability.arrival_airport);

  // Skip this availability if airports are missing
  if (!departureAirport || !arrivalAirport) {
    console.warn(`Skipping availability ${availability.id}: missing airport data`);
    return null;
  }

  const aircraft = estimateAircraftCategory(availability.seats, availability.registration);

  // Parse date and time
  let departureDate: string;
  try {
    departureDate = format(parseISO(availability.departure_date), "yyyy-MM-dd");
  } catch (error) {
    console.warn(`Skipping availability ${availability.id}: invalid date`);
    return null;
  }

  const departureTime = availability.departure_time || "09:00";

  // Generate default amenities
  const amenities = ["WiFi", "Refreshments", "Lavatory"];
  if (aircraft.capacity > 8) {
    amenities.push("Full Galley", "Entertainment System");
  }

  return {
    id: `aviapages-${availability.id}`,
    departureAirport,
    arrivalAirport,
    departureDate,
    departureTime,
    estimatedDuration: calculateDuration(departureAirport, arrivalAirport),
    aircraftType: aircraft.type,
    aircraftModel: availability.aircraft_type || availability.registration || aircraft.model,
    aircraftImageUrl: getAircraftImageUrl(aircraft.type),
    seatingCapacity: aircraft.capacity,
    operator: "Aviapages Network",
    operatorPhone: "+1-877-359-4284",
    operatorEmail: "support@aviapages.com",
    price: availability.price || 0,
    availableSeats: availability.seats || aircraft.capacity,
    amenities,
    status: "available",
  };
}

/**
 * Fetch empty legs from Aviapages API
 */
export async function fetchAviapagesEmptyLegs(params?: {
  departureAirport?: string;
  arrivalAirport?: string;
  dateFrom?: Date;
  dateTo?: Date;
}): Promise<EmptyLeg[]> {
  try {
    // Convert dates to UTC ISO format as required by the API
    const fromDate = params?.dateFrom || new Date();
    const toDate = params?.dateTo || addHours(new Date(), 720); // 30 days from now

    const availabilities = await aviapagesClient.getAllAvailabilities({
      from_date_utc: toUTCISO(fromDate),
      to_date_utc: toUTCISO(toDate),
      departure_airport: params?.departureAirport,
      arrival_airport: params?.arrivalAirport,
    });

    // Map and filter out null values (invalid/incomplete data)
    const mappedFlights = availabilities
      .map(mapAviapagesAvailability)
      .filter((flight): flight is EmptyLeg => flight !== null);

    console.log(`Fetched ${availabilities.length} availabilities, ${mappedFlights.length} valid flights`);

    return mappedFlights;
  } catch (error) {
    // Use console.warn instead of console.error to prevent error overlay in development
    console.warn("Error fetching Aviapages empty legs:", error);
    throw error;
  }
}
