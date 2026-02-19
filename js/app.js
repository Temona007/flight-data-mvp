/**
 * Flights MVP — Main application logic
 * Analytics: placeholder for future GA/ Mixpanel / custom events
 */
const analytics = {
  track(event, data = {}) {
    console.log('[Analytics]', event, data);
    // Future: gtag('event', event, data); or mixpanel.track(event, data);
  },
};

(function () {
  'use strict';

  const elements = {
    form: document.getElementById('search-form'),
    origin: document.getElementById('origin'),
    destination: document.getElementById('destination'),
    departure: document.getElementById('departure'),
    return: document.getElementById('return'),
    passengers: document.getElementById('passengers'),
    swapBtn: document.getElementById('swap-btn'),
    resultsSection: document.getElementById('results-section'),
    flightsList: document.getElementById('flights-list'),
    resultsCount: document.getElementById('results-count'),
    filterStops: document.getElementById('filter-stops'),
    filterAirlines: document.getElementById('filter-airlines'),
    priceMin: document.getElementById('price-min'),
    priceMax: document.getElementById('price-max'),
    btnSearch: document.querySelector('.btn-search'),
  };

  let allFlights = [];
  let filteredFlights = [];

  // Initialize
  function init() {
    populateCities();
    setMinDates();
    populateAirlineFilter();
    bindEvents();
  }

  function populateCities() {
    const options = DEMO_CITIES.map(
      (c) => `<option value="${c.code}">${c.name}</option>`
    );
    elements.origin.innerHTML = '<option value="">Select origin</option>' + options.join('');
    elements.destination.innerHTML = '<option value="">Select destination</option>' + options.join('');
  }

  function setMinDates() {
    const today = new Date().toISOString().split('T')[0];
    elements.departure.min = today;
    elements.return.min = today;
  }

  function populateAirlineFilter() {
    const options = DEMO_AIRLINES.map(
      (a) => `<option value="${a.code}">${a.name}</option>`
    );
    elements.filterAirlines.innerHTML =
      '<option value="all">All airlines</option>' + options.join('');
  }

  function bindEvents() {
    elements.form.addEventListener('submit', handleSearch);
    elements.swapBtn.addEventListener('click', swapOriginDest);
    elements.passengers.parentElement.querySelectorAll('.stepper-btn').forEach((btn) => {
      btn.addEventListener('click', () => handlePassengerStep(btn.dataset.action));
    });
    elements.filterStops.addEventListener('click', (e) => {
      if (e.target.classList.contains('chip')) {
        elements.filterStops.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
        e.target.classList.add('active');
        applyFilters();
      }
    });
    elements.filterAirlines.addEventListener('change', applyFilters);
    elements.priceMin.addEventListener('input', debounce(applyFilters, 300));
    elements.priceMax.addEventListener('input', debounce(applyFilters, 300));
  }

  function handlePassengerStep(action) {
    const input = elements.passengers;
    let val = parseInt(input.value, 10) || 1;
    if (action === 'increase' && val < 9) val++;
    if (action === 'decrease' && val > 1) val--;
    input.value = val;
  }

  function swapOriginDest() {
    const o = elements.origin.value;
    const d = elements.destination.value;
    elements.origin.value = d;
    elements.destination.value = o;
  }

  function handleSearch(e) {
    e.preventDefault();
    const origin = elements.origin.value;
    const destination = elements.destination.value;
    const departure = elements.departure.value;
    const ret = elements.return.value;
    const passengers = parseInt(elements.passengers.value, 10) || 1;

    if (!origin || !destination || !departure) return;

    if (origin === destination) {
      alert('Origin and destination must be different.');
      return;
    }

    setLoading(true);
    analytics.track('search', { origin, destination, departure, return: ret, passengers });

    setTimeout(() => {
      allFlights = generateDemoFlights(origin, destination, departure, ret || null, passengers);
      filteredFlights = [...allFlights];
      renderResults();
      elements.resultsSection.classList.add('visible');
      elements.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setLoading(false);
    }, 800);
  }

  function setLoading(loading) {
    elements.btnSearch.classList.toggle('loading', loading);
    elements.btnSearch.disabled = loading;
  }

  function getActiveStopFilter() {
    const active = elements.filterStops.querySelector('.chip.active');
    return active ? active.dataset.value : 'all';
  }

  function applyFilters() {
    const stopFilter = getActiveStopFilter();
    const airlineFilter = elements.filterAirlines.value;
    const minPrice = parseInt(elements.priceMin.value, 10) || 0;
    const maxPrice = parseInt(elements.priceMax.value, 10) || Infinity;

    filteredFlights = allFlights.filter((f) => {
      if (stopFilter !== 'all') {
        const stops = parseInt(stopFilter, 10);
        if (stops === 2) {
          if (f.stops < 2) return false;
        } else if (f.stops !== stops) {
          return false;
        }
      }
      if (airlineFilter !== 'all' && f.airline.code !== airlineFilter) return false;
      if (f.price < minPrice) return false;
      if (maxPrice !== Infinity && f.price > maxPrice) return false;
      return true;
    });

    renderResults();
  }

  function formatDuration(hours, mins) {
    if (mins > 0) return `${hours}h ${mins}m`;
    return `${hours}h`;
  }

  function renderResults() {
    const list = elements.flightsList;
    list.innerHTML = '';

    if (filteredFlights.length === 0) {
      list.innerHTML = `
        <div class="no-results">
          <div class="no-results-icon">✈</div>
          <p>No flights match your filters.</p>
          <p style="margin-top: 0.5rem; font-size: 0.9rem;">Try adjusting your search criteria.</p>
        </div>
      `;
      elements.resultsCount.textContent = '0 flights found';
      return;
    }

    elements.resultsCount.textContent = `${filteredFlights.length} flight${filteredFlights.length !== 1 ? 's' : ''} found`;

    filteredFlights.forEach((flight, i) => {
      const stopsText =
        flight.stops === 0 ? 'Direct' : flight.stops === 1 ? '1 stop' : `${flight.stops} stops`;
      const duration = formatDuration(flight.duration.hours, flight.duration.mins);

      const card = document.createElement('div');
      card.className = 'flight-card';
      card.style.animationDelay = `${i * 0.04}s`;

      card.innerHTML = `
        <div class="flight-main">
          <div class="flight-route">
            <span class="airport">${flight.origin}</span>
            <span class="arrow">→</span>
            <span class="airport">${flight.destination}</span>
          </div>
          <div class="flight-meta">
            <span>🕐 ${flight.departureTime} – ${flight.arrivalTime}</span>
            <span>⏱ ${duration}</span>
            <span>${stopsText}</span>
          </div>
          <div class="flight-airline">${flight.airline.name}</div>
        </div>
        <div class="flight-price">$${flight.price}</div>
      `;

      list.appendChild(card);
    });
  }

  function debounce(fn, ms) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  init();
})();
