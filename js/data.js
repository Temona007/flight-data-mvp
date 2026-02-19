/**
 * Demo flight data for MVP
 * Real product would fetch from flight APIs
 */
const DEMO_CITIES = [
  { code: 'JFK', name: 'New York (JFK)', country: 'USA' },
  { code: 'LAX', name: 'Los Angeles (LAX)', country: 'USA' },
  { code: 'LHR', name: 'London (LHR)', country: 'UK' },
  { code: 'CDG', name: 'Paris (CDG)', country: 'France' },
  { code: 'DXB', name: 'Dubai (DXB)', country: 'UAE' },
  { code: 'SIN', name: 'Singapore (SIN)', country: 'Singapore' },
  { code: 'NRT', name: 'Tokyo (NRT)', country: 'Japan' },
  { code: 'SYD', name: 'Sydney (SYD)', country: 'Australia' },
  { code: 'MIA', name: 'Miami (MIA)', country: 'USA' },
  { code: 'ORD', name: 'Chicago (ORD)', country: 'USA' },
  { code: 'AMS', name: 'Amsterdam (AMS)', country: 'Netherlands' },
  { code: 'FCO', name: 'Rome (FCO)', country: 'Italy' },
];

const DEMO_AIRLINES = [
  { code: 'AA', name: 'American Airlines' },
  { code: 'UA', name: 'United Airlines' },
  { code: 'DL', name: 'Delta Air Lines' },
  { code: 'BA', name: 'British Airways' },
  { code: 'AF', name: 'Air France' },
  { code: 'EK', name: 'Emirates' },
  { code: 'SQ', name: 'Singapore Airlines' },
  { code: 'JL', name: 'Japan Airlines' },
  { code: 'LH', name: 'Lufthansa' },
  { code: 'KL', name: 'KLM' },
  { code: 'QF', name: 'Qantas' },
  { code: 'WN', name: 'Southwest' },
];

/**
 * Generate demo flights based on search params
 */
function generateDemoFlights(origin, destination, departureDate, returnDate, passengers = 1) {
  const flights = [];
  const airlines = [...DEMO_AIRLINES];
  const stopOptions = [0, 1, 2]; // 0 = direct, 1 = 1 stop, 2 = 2 stops

  // Shuffle airlines for variety
  for (let i = airlines.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [airlines[i], airlines[j]] = [airlines[j], airlines[i]];
  }

  // Generate 15-25 flights with varied prices and durations
  const count = 18 + Math.floor(Math.random() * 8);
  for (let i = 0; i < count; i++) {
    const stops = stopOptions[Math.floor(Math.random() * stopOptions.length)];
    const basePrice = 80 + Math.floor(Math.random() * 400) + (stops * 25);
    const price = Math.round(basePrice * passengers * (0.9 + Math.random() * 0.2));
    const durationHours = 2 + stops * 2 + Math.floor(Math.random() * 4);
    const durationMins = Math.floor(Math.random() * 60);
    const airline = airlines[i % airlines.length];

    flights.push({
      id: `flight-${Date.now()}-${i}`,
      origin,
      destination,
      airline,
      price,
      duration: { hours: durationHours, mins: durationMins },
      stops,
      departureTime: `${String(6 + Math.floor(Math.random() * 16)).padStart(2, '0')}:${String(Math.floor(Math.random() * 12) * 5).padStart(2, '0')}`,
      arrivalTime: `${String(8 + durationHours + Math.floor(Math.random() * 4)).padStart(2, '0')}:${String(Math.floor(Math.random() * 12) * 5).padStart(2, '0')}`,
      departureDate,
      returnDate,
      passengers,
    });
  }

  return flights.sort((a, b) => a.price - b.price);
}
