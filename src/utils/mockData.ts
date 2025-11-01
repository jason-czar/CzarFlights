import { Airport, EmptyLeg } from "../types/flight";
import { addDays, format } from "date-fns";

export const US_AIRPORTS: Airport[] = [
  {
    code: "JFK",
    name: "John F. Kennedy International",
    city: "New York",
    state: "NY",
    latitude: 40.6413,
    longitude: -73.7781,
  },
  {
    code: "LAX",
    name: "Los Angeles International",
    city: "Los Angeles",
    state: "CA",
    latitude: 33.9416,
    longitude: -118.4085,
  },
  {
    code: "MIA",
    name: "Miami International",
    city: "Miami",
    state: "FL",
    latitude: 25.7959,
    longitude: -80.2870,
  },
  {
    code: "ORD",
    name: "O'Hare International",
    city: "Chicago",
    state: "IL",
    latitude: 41.9742,
    longitude: -87.9073,
  },
  {
    code: "DFW",
    name: "Dallas/Fort Worth International",
    city: "Dallas",
    state: "TX",
    latitude: 32.8998,
    longitude: -97.0403,
  },
  {
    code: "LAS",
    name: "Harry Reid International",
    city: "Las Vegas",
    state: "NV",
    latitude: 36.0840,
    longitude: -115.1537,
  },
  {
    code: "SEA",
    name: "Seattle-Tacoma International",
    city: "Seattle",
    state: "WA",
    latitude: 47.4502,
    longitude: -122.3088,
  },
  {
    code: "BOS",
    name: "Logan International",
    city: "Boston",
    state: "MA",
    latitude: 42.3656,
    longitude: -71.0096,
  },
  {
    code: "ATL",
    name: "Hartsfield-Jackson Atlanta International",
    city: "Atlanta",
    state: "GA",
    latitude: 33.6407,
    longitude: -84.4277,
  },
  {
    code: "PHX",
    name: "Phoenix Sky Harbor International",
    city: "Phoenix",
    state: "AZ",
    latitude: 33.4352,
    longitude: -112.0101,
  },
  {
    code: "DEN",
    name: "Denver International",
    city: "Denver",
    state: "CO",
    latitude: 39.8561,
    longitude: -104.6737,
  },
  {
    code: "SFO",
    name: "San Francisco International",
    city: "San Francisco",
    state: "CA",
    latitude: 37.6213,
    longitude: -122.3790,
  },
  {
    code: "MCO",
    name: "Orlando International",
    city: "Orlando",
    state: "FL",
    latitude: 28.4312,
    longitude: -81.3081,
  },
  {
    code: "EWR",
    name: "Newark Liberty International",
    city: "Newark",
    state: "NJ",
    latitude: 40.6895,
    longitude: -74.1745,
  },
  {
    code: "IAH",
    name: "George Bush Intercontinental",
    city: "Houston",
    state: "TX",
    latitude: 29.9902,
    longitude: -95.3368,
  },
];

const AIRCRAFT_TYPES = [
  {
    type: "Light Jet",
    models: ["Cessna Citation CJ3", "Embraer Phenom 300", "Learjet 75"],
    capacity: [6, 7, 8],
    images: [
      "https://images.unsplash.com/photo-1540962351504-03099e0a754b?w=800&q=80",
      "https://images.unsplash.com/photo-1474302770737-173ee21bab63?w=800&q=80",
      "https://images.unsplash.com/photo-1583792564149-cbf5e6cda436?w=800&q=80"
    ]
  },
  {
    type: "Midsize Jet",
    models: ["Hawker 800XP", "Cessna Citation XLS", "Learjet 60"],
    capacity: [8, 9, 9],
    images: [
      "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80",
      "https://images.unsplash.com/photo-1520869562399-e772f042f422?w=800&q=80",
      "https://images.unsplash.com/photo-1542361345-89e58247f2d5?w=800&q=80"
    ]
  },
  {
    type: "Super Midsize",
    models: ["Cessna Citation X", "Gulfstream G200", "Challenger 300"],
    capacity: [9, 10, 10],
    images: [
      "https://images.unsplash.com/photo-1540962351504-03099e0a754b?w=800&q=80",
      "https://images.unsplash.com/photo-1583792564149-cbf5e6cda436?w=800&q=80",
      "https://images.unsplash.com/photo-1474302770737-173ee21bab63?w=800&q=80"
    ]
  },
  {
    type: "Heavy Jet",
    models: ["Gulfstream G550", "Bombardier Global 6000", "Dassault Falcon 7X"],
    capacity: [14, 16, 14],
    images: [
      "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80",
      "https://images.unsplash.com/photo-1520869562399-e772f042f422?w=800&q=80",
      "https://images.unsplash.com/photo-1542361345-89e58247f2d5?w=800&q=80"
    ]
  },
];

const OPERATORS = [
  { name: "NetJets", phone: "+1-800-638-5387", email: "charter@netjets.com" },
  { name: "VistaJet", phone: "+1-866-839-1555", email: "bookings@vistajet.com" },
  { name: "Wheels Up", phone: "+1-855-359-4335", email: "concierge@wheelsup.com" },
  { name: "Flexjet", phone: "+1-800-353-9538", email: "sales@flexjet.com" },
  { name: "XO", phone: "+1-855-976-8463", email: "support@flyxo.com" },
  { name: "PrivateFly", phone: "+1-203-451-0080", email: "usa@privatefly.com" },
  { name: "Sentient Jet", phone: "+1-866-738-4368", email: "info@sentientjet.com" },
  { name: "Air Charter Service", phone: "+1-888-242-7837", email: "us@aircharterservice.com" },
];

const AMENITIES = [
  "WiFi",
  "Refreshments",
  "Full Galley",
  "Entertainment System",
  "Sleeping Configuration",
  "Conference Room Setup",
  "Lavatory",
  "Premium Catering",
];

function generateRandomTime(): string {
  const hours = Math.floor(Math.random() * 16) + 6; // 6 AM to 10 PM
  const minutes = Math.floor(Math.random() * 4) * 15; // 0, 15, 30, 45
  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
}

function calculateDuration(from: Airport, to: Airport): string {
  const distance = Math.sqrt(
    Math.pow(to.latitude - from.latitude, 2) +
    Math.pow(to.longitude - from.longitude, 2)
  );
  const hours = Math.floor(distance * 50); // Rough estimate
  const minutes = Math.floor((distance * 50 - hours) * 60);
  return `${hours}h ${minutes}m`;
}

function getRandomAmenities(): string[] {
  const count = Math.floor(Math.random() * 4) + 3; // 3-6 amenities
  const shuffled = [...AMENITIES].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

export function generateMockEmptyLegs(): EmptyLeg[] {
  const emptyLegs: EmptyLeg[] = [];
  const today = new Date();

  // Generate 120 empty legs - heavily weighted towards next 3 days
  for (let i = 0; i < 120; i++) {
    // 70% of flights in next 3 days, 30% in next 30 days
    const daysAhead = Math.random() < 0.7
      ? Math.floor(Math.random() * 3)  // 0-2 days ahead
      : Math.floor(Math.random() * 30); // 0-29 days ahead
    const departureDate = addDays(today, daysAhead);

    // Random airports
    const shuffledAirports = [...US_AIRPORTS].sort(() => 0.5 - Math.random());
    const departureAirport = shuffledAirports[0];
    const arrivalAirport = shuffledAirports[1];

    // Random aircraft
    const aircraftCategory = AIRCRAFT_TYPES[Math.floor(Math.random() * AIRCRAFT_TYPES.length)];
    const modelIndex = Math.floor(Math.random() * aircraftCategory.models.length);
    const aircraftModel = aircraftCategory.models[modelIndex];
    const seatingCapacity = aircraftCategory.capacity[modelIndex];

    // Calculate price based on distance and aircraft type
    const distance = Math.sqrt(
      Math.pow(arrivalAirport.latitude - departureAirport.latitude, 2) +
      Math.pow(arrivalAirport.longitude - departureAirport.longitude, 2)
    );
    const basePrice = AIRCRAFT_TYPES.indexOf(aircraftCategory) * 5000 + 3000;
    const price = Math.round((basePrice + distance * 500) / 100) * 100;

    // Random operator
    const operator = OPERATORS[Math.floor(Math.random() * OPERATORS.length)];

    emptyLegs.push({
      id: `EL-${i + 1}${Date.now()}`,
      departureAirport,
      arrivalAirport,
      departureDate: format(departureDate, "yyyy-MM-dd"),
      departureTime: generateRandomTime(),
      estimatedDuration: calculateDuration(departureAirport, arrivalAirport),
      aircraftType: aircraftCategory.type,
      aircraftModel,
      aircraftImageUrl: aircraftCategory.images[modelIndex],
      seatingCapacity,
      operator: operator.name,
      operatorPhone: operator.phone,
      operatorEmail: operator.email,
      price,
      availableSeats: seatingCapacity,
      amenities: getRandomAmenities(),
      status: "available",
    });
  }

  return emptyLegs.sort((a, b) =>
    new Date(a.departureDate).getTime() - new Date(b.departureDate).getTime()
  );
}
