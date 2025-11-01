# Private Jet Empty Legs Tracker - Complete Build Prompt

Build a premium private jet empty legs booking app with the following specifications:

## Core Concept
A subscription-based mobile app where members get FREE access to empty leg private jet flights. Users pay a monthly/yearly subscription fee and can book any available empty leg flight at no additional charge.

## Key Features to Implement

### 1. Theme System (CRITICAL - Implement First)
- **Dark mode (DEFAULT)**: Pure grayscale aesthetic
  - Black background (#000000)
  - Neutral-900 cards (#171717)
  - Neutral-800 secondary surfaces (#262626)
  - White text with gray variants (#A3A3A3, #737373)
  - White accents for buttons/highlights
  - NO COLORS - completely monochrome
- **Light mode**: Colorful with blue accents (#3B82F6)
- Toggle in Profile > App Settings
- Persist preference with AsyncStorage
- Apply to ALL screens

### 2. Subscription-Based Pricing Model
- Empty leg flights are FREE for subscribers
- Display "FREE" badges instead of prices
- Optional price visibility toggle on detail screen (shows full charter price for reference)
- Two subscription tiers:
  - Monthly: $20,000/month
  - Yearly: $100,000/year (save $140,000)
- Subscription plans screen accessible from Profile

### 3. Data Source - Aviapages API
- Use real Aviapages API for live flight data
- API endpoint: getAllAvailabilities
- Implement smart caching (4-hour cache to respect API limits)
- Automatic fallback to mock data if API unavailable
- Rate limit protection (3,000 calls/month limit)
- Show user-friendly messages when using fallback data

### 4. Aircraft Images
- Add aircraft images to all flight data
- Display on:
  - Flight detail screen: Full-width header (264px height)
  - List view: Left thumbnail (112px wide)
  - Home screen: Background images on featured cards
  - Favorites: Thumbnails
- Use high-quality images from Unsplash or similar

### 5. Screen Structure & Design

#### Home Screen (Dark by default)
- Time-based greeting (Good Morning/Afternoon/Evening)
- Quick stats cards: Available flights & Saved favorites
- Featured flights section (departing within 3 days)
- Horizontal scrolling flight cards with aircraft images
- Your favorites section with thumbnails
- Quick action buttons
- All grayscale in dark mode

#### List Screen
- Search bar (airports, cities, operators)
- Sort options: By Date / By Price
- Filters button
- Flight count and refresh button
- Flight cards with:
  - Aircraft thumbnail on left
  - Route (JFK → LAX)
  - City pairs
  - Departure date/time
  - Aircraft type
  - Capacity
  - Operator
  - Duration
  - FREE badge

#### Flight Detail Screen
- Full-width aircraft image header
- Route display with icons
- "Included with Subscription" banner with FREE badge
- Optional price toggle (eye icon) to view charter price
- Flight details: date, time, duration, aircraft
- Operator contact info (phone/email)
- Amenities list
- Share and favorite buttons
- Book button

#### Profile Screen
- User avatar and info
- **Dark Mode toggle (prominent position)**
- Profile information (editable)
- App settings section
- Subscription plans link
- API usage dashboard link
- Support section
- Logout button

#### Favorites Screen
- List of saved flights
- Flight cards with thumbnails
- Clear all button
- Empty state with heart icon

#### Calendar Screen
- Calendar view with react-native-calendars
- Marked dates with available flights
- Flight count badges on dates
- List of flights for selected date

#### Map Screen
- react-native-maps integration
- Airport markers
- Flight route polylines
- Bottom sheet with flight details

#### Filters Screen
- Price range sliders (show for reference)
- Date range picker
- Aircraft type checkboxes
- Operator selection
- Passenger capacity range
- Reset filters button

#### Booking Flow
- Passenger information form
- Trip purpose selection
- Special requests textarea
- Confirmation screen
- Success modal

#### Onboarding (5 slides)
- Welcome screen
- Feature highlights
- Subscription explanation
- Browse flights demo
- Get started button

### 6. Authentication System
- Login screen
- Registration screen
- Demo auth with Zustand + AsyncStorage
- Profile management
- Protected routes

### 7. State Management (Zustand)
Required stores:
- `themeStore.ts`: Dark/light theme toggle
- `authStore.ts`: User authentication
- `flightStore.ts`: Flights, filters, search, API integration
- `favoritesStore.ts`: Saved flights
- `bookingStore.ts`: Booking state
- `onboardingStore.ts`: First-time user flow

### 8. Technical Specifications
- Expo SDK 53
- React Native 0.76.7
- TypeScript (strict mode)
- Nativewind v3 (TailwindCSS)
- Zustand with AsyncStorage persistence
- React Navigation (native stack, bottom tabs)
- @expo/vector-icons (Ionicons)
- react-native-maps
- react-native-calendars
- @shopify/flash-list
- date-fns

### 9. Styling Guidelines
- Use Nativewind/TailwindCSS classes
- Grayscale only for dark mode
- SafeAreaView from react-native-safe-area-context
- Haptic feedback on interactions
- Smooth animations
- Apple Human Interface Design principles

### 10. File Structure
```
src/
├── components/
│   └── FavoriteButton.tsx
├── screens/
│   ├── HomeScreen.tsx (GRAYSCALE DARK)
│   ├── ListScreen.tsx (GRAYSCALE DARK)
│   ├── FlightDetailScreen.tsx (GRAYSCALE DARK)
│   ├── ProfileScreen.tsx (GRAYSCALE DARK)
│   ├── FavoritesScreen.tsx (GRAYSCALE DARK)
│   ├── CalendarScreen.tsx
│   ├── MapScreen.tsx
│   ├── FiltersScreen.tsx
│   ├── BookingFormScreen.tsx
│   ├── BookingConfirmationScreen.tsx
│   ├── SubscriptionScreen.tsx
│   ├── ApiUsageScreen.tsx
│   ├── LoginScreen.tsx
│   ├── RegisterScreen.tsx
│   └── OnboardingScreen.tsx
├── navigation/
│   └── AppNavigator.tsx (bottom tabs + stack)
├── api/
│   ├── aviapages.ts (API client)
│   └── chat-service.ts (LLM integrations)
├── types/
│   ├── flight.ts (EmptyLeg, Airport interfaces)
│   └── aviapages.ts (API response types)
├── utils/
│   ├── mockData.ts (fallback data generator)
│   ├── aviapagesMapper.ts (API to app data mapping)
│   ├── apiUsageTracker.ts (track API calls)
│   ├── haptics.ts (feedback utilities)
│   └── cn.ts (classname merger)
└── state/
    ├── themeStore.ts (CRITICAL - dark/light theme)
    ├── authStore.ts
    ├── flightStore.ts
    ├── favoritesStore.ts
    ├── bookingStore.ts
    └── onboardingStore.ts
```

### 11. Important Implementation Notes

**CRITICAL RULES:**
1. **Default to dark mode (grayscale)** - pure black, white, and grays only
2. **NO blue/green/colored accents in dark mode** - only in light mode
3. **Implement theme toggle FIRST** - all screens must support both themes
4. **Use real Aviapages API** - not just mock data
5. **Show FREE badges** - not prices (subscription model)
6. **Add aircraft images** - to all flight displays
7. **Use double quotes** for strings (never single quotes with apostrophes)
8. **Haptic feedback** on all interactive elements

**Aviapages API Setup:**
- Environment variables needed: `EXPO_PUBLIC_AVIAPAGES_API_KEY`
- Account ID: 24330
- Implement caching (4 hours)
- Handle rate limits gracefully
- Show error messages to user

**Mock Data:**
- Generate 120 realistic empty leg flights
- 70% within 3 days (featured)
- Include aircraft images URLs
- Various operators, aircraft types, routes

**Theme Toggle Location:**
- Profile Screen > App Settings > First item
- Moon icon for dark mode / Sun icon for light mode
- Switch component with haptic feedback

### 12. Design Aesthetic

**Dark Mode (Default):**
- Sleek, sophisticated, premium feel
- Pure monochrome: blacks, whites, grays
- High contrast
- Minimalist
- Professional

**Light Mode:**
- Bright, friendly, inviting
- Blue accents (#3B82F6)
- Green success states (#10B981)
- Colorful and vibrant

### 13. User Experience Focus
- Emphasize subscription value ("FREE for members")
- Make booking process simple
- Beautiful aircraft imagery
- Smooth, intuitive navigation
- Clear visual hierarchy
- Excellent typography
- Generous white space

## Build Order (Recommended)

1. **Setup theme store** (dark/light with grayscale)
2. **Create basic navigation** (tabs + stack)
3. **Build HomeScreen** (with theme support)
4. **Build ListScreen** (with theme support)
5. **Build FlightDetailScreen** (with theme support)
6. **Build ProfileScreen** (with theme toggle)
7. **Implement Aviapages API integration**
8. **Add aircraft images** to all screens
9. **Build remaining screens** (Calendar, Map, Filters, etc.)
10. **Add booking flow**
11. **Add authentication**
12. **Add onboarding**
13. **Polish and test theme switching**

## Success Criteria
- ✅ Dark mode is pure grayscale (no colors)
- ✅ Light mode has full color palette
- ✅ Theme toggle works on all screens
- ✅ Real Aviapages API integration with caching
- ✅ FREE subscription model displayed prominently
- ✅ Aircraft images on all flight displays
- ✅ Smooth, professional user experience
- ✅ All screens fully functional

## Final Notes
This is a premium app for high-net-worth individuals. Every detail matters. Focus on:
- Beautiful design
- Smooth animations
- Excellent typography
- Premium feel
- Reliability
- Performance

The grayscale dark mode should feel sophisticated and exclusive, like a luxury product. The light mode should feel inviting and modern.
