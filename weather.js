// ===== WMO WEATHER CODES =====
const weatherCodes = {
  0: { label: 'Clear Sky', icon: 'fa-sun', theme: 'sunny' },
  1: { label: 'Mainly Clear', icon: 'fa-cloud-sun', theme: 'sunny' },
  2: { label: 'Partly Cloudy', icon: 'fa-cloud-sun', theme: 'cloudy' },
  3: { label: 'Overcast', icon: 'fa-cloud', theme: 'cloudy' },
  45: { label: 'Fog', icon: 'fa-smog', theme: 'cloudy' },
  48: { label: 'Depositing Rime Fog', icon: 'fa-smog', theme: 'cloudy' },
  51: { label: 'Light Drizzle', icon: 'fa-cloud-rain', theme: 'rainy' },
  53: { label: 'Moderate Drizzle', icon: 'fa-cloud-rain', theme: 'rainy' },
  55: { label: 'Dense Drizzle', icon: 'fa-cloud-showers-heavy', theme: 'rainy' },
  56: { label: 'Light Freezing Drizzle', icon: 'fa-snowflake', theme: 'rainy' },
  57: { label: 'Dense Freezing Drizzle', icon: 'fa-snowflake', theme: 'rainy' },
  61: { label: 'Slight Rain', icon: 'fa-cloud-rain', theme: 'rainy' },
  63: { label: 'Moderate Rain', icon: 'fa-cloud-showers-heavy', theme: 'rainy' },
  65: { label: 'Heavy Rain', icon: 'fa-cloud-showers-heavy', theme: 'rainy' },
  66: { label: 'Light Freezing Rain', icon: 'fa-snowflake', theme: 'rainy' },
  67: { label: 'Heavy Freezing Rain', icon: 'fa-snowflake', theme: 'rainy' },
  71: { label: 'Slight Snow', icon: 'fa-snowflake', theme: 'rainy' },
  73: { label: 'Moderate Snow', icon: 'fa-snowflake', theme: 'rainy' },
  75: { label: 'Heavy Snow', icon: 'fa-snowflake', theme: 'rainy' },
  77: { label: 'Snow Grains', icon: 'fa-snowflake', theme: 'rainy' },
  80: { label: 'Slight Rain Showers', icon: 'fa-cloud-rain', theme: 'rainy' },
  81: { label: 'Moderate Rain Showers', icon: 'fa-cloud-showers-heavy', theme: 'rainy' },
  82: { label: 'Violent Rain Showers', icon: 'fa-cloud-showers-heavy', theme: 'rainy' },
  85: { label: 'Slight Snow Showers', icon: 'fa-snowflake', theme: 'rainy' },
  86: { label: 'Heavy Snow Showers', icon: 'fa-snowflake', theme: 'rainy' },
  95: { label: 'Thunderstorm', icon: 'fa-bolt', theme: 'rainy' },
  96: { label: 'Thunderstorm with Hail', icon: 'fa-bolt', theme: 'rainy' },
  99: { label: 'Thunderstorm with Heavy Hail', icon: 'fa-bolt', theme: 'rainy' }
};

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// ===== DOM ELEMENTS =====
const app = document.getElementById('app');
const loadingOverlay = document.getElementById('loadingOverlay');
const errorOverlay = document.getElementById('errorOverlay');
const errorMessage = document.getElementById('errorMessage');
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const cityName = document.getElementById('cityName');
const currentDate = document.getElementById('currentDate');
const temperature = document.getElementById('temperature');
const weatherIcon = document.getElementById('weatherIcon');
const condition = document.getElementById('condition');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const feelsLike = document.getElementById('feelsLike');
const pressure = document.getElementById('pressure');
const pressureItem = document.getElementById('pressureItem');
const forecastRow = document.getElementById('forecastRow');

// ===== THEME SWITCHING =====
function setTheme(themeName) {
  const root = document.documentElement;
  const themes = {
    sunny: {
      '--bg': 'var(--sunny-bg)',
      '--card-bg': 'var(--sunny-card)',
      '--card-border': 'var(--sunny-card-border)',
      '--text': 'var(--sunny-text)',
      '--text-light': 'var(--sunny-text-light)',
      '--text-muted': 'var(--sunny-text-muted)',
      '--accent': 'var(--sunny-accent)',
      '--detail-bg': 'var(--sunny-detail-bg)',
      '--forecast-bg': 'var(--sunny-forecast-bg)',
      '--icon-color': 'var(--sunny-icon)'
    },
    rainy: {
      '--bg': 'var(--rainy-bg)',
      '--card-bg': 'var(--rainy-card)',
      '--card-border': 'var(--rainy-card-border)',
      '--text': 'var(--rainy-text)',
      '--text-light': 'var(--rainy-text-light)',
      '--text-muted': 'var(--rainy-text-muted)',
      '--accent': 'var(--rainy-accent)',
      '--detail-bg': 'var(--rainy-detail-bg)',
      '--forecast-bg': 'var(--rainy-forecast-bg)',
      '--icon-color': 'var(--rainy-icon)'
    },
    vibrant: {
      '--bg': 'var(--vibrant-bg)',
      '--card-bg': 'var(--vibrant-card)',
      '--card-border': 'var(--vibrant-card-border)',
      '--text': 'var(--vibrant-text)',
      '--text-light': 'var(--vibrant-text-light)',
      '--text-muted': 'var(--vibrant-text-muted)',
      '--accent': 'var(--vibrant-accent)',
      '--detail-bg': 'var(--vibrant-detail-bg)',
      '--forecast-bg': 'var(--vibrant-forecast-bg)',
      '--icon-color': 'var(--vibrant-icon)'
    },
    cloudy: {
      '--bg': 'var(--glass-bg)',
      '--card-bg': 'var(--glass-card)',
      '--card-border': 'var(--glass-card-border)',
      '--text': 'var(--glass-text)',
      '--text-light': 'var(--glass-text-light)',
      '--text-muted': 'var(--glass-text-muted)',
      '--accent': 'var(--glass-accent)',
      '--detail-bg': 'var(--glass-detail-bg)',
      '--forecast-bg': 'var(--glass-forecast-bg)',
      '--icon-color': 'var(--glass-icon)'
    }
  };

  const t = themes[themeName] || themes.sunny;
  for (const [key, value] of Object.entries(t)) {
    root.style.setProperty(key, value);
  }
}

// ===== GEOCODING: City -> Lat/Lon =====
async function getCityCoords(city) {
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
  const data = await res.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(`City "${city}" not found. Please try another city name.`);
  }
  return data.results[0];
}

// ===== FETCH WEATHER =====
async function fetchWeather(lat, lon, city, country) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,pressure_msl&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=6`;

  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch weather data');
  return await res.json();
}

// ===== UPDATE UI =====
function updateUI(data, city, country) {
  const current = data.current;
  const daily = data.daily;
  const wmo = weatherCodes[current.weather_code] || weatherCodes[0];

  // Theme
  setTheme(wmo.theme);

  // Location & Date
  cityName.textContent = `${city}, ${country || 'US'}`;
  const now = new Date();
  currentDate.textContent = now.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });

  // Main weather
  temperature.textContent = Math.round(current.temperature_2m);
  weatherIcon.innerHTML = `<i class="fas ${wmo.icon}"></i>`;
  condition.textContent = wmo.label;

  // Details
  humidity.textContent = `${current.relative_humidity_2m}%`;
  windSpeed.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  feelsLike.textContent = `${Math.round(current.apparent_temperature)}°C`;

  if (current.pressure_msl !== undefined) {
    pressure.textContent = `${Math.round(current.pressure_msl)} hPa`;
    pressureItem.style.display = 'flex';
  } else {
    pressureItem.style.display = 'none';
  }

  // Forecast (skip today, show next 5 days)
  forecastRow.innerHTML = '';
  for (let i = 1; i <= 5; i++) {
    const date = new Date(daily.time[i]);
    const dayName = dayNames[date.getDay()];
    const dayWmo = weatherCodes[daily.weather_code[i]] || weatherCodes[0];
    const maxTemp = Math.round(daily.temperature_2m_max[i]);
    const minTemp = Math.round(daily.temperature_2m_min[i]);

    const dayEl = document.createElement('div');
    dayEl.className = 'forecast-day';
    dayEl.innerHTML = `
      <div class="forecast-day-name">${dayName}</div>
      <div class="forecast-day-icon"><i class="fas ${dayWmo.icon}"></i></div>
      <div class="forecast-day-temps"><span class="high">${maxTemp}°</span> / ${minTemp}°</div>
    `;
    forecastRow.appendChild(dayEl);
  }
}

// ===== MAIN FLOW =====
async function loadWeather(cityName) {
  loadingOverlay.style.display = 'flex';
  errorOverlay.style.display = 'none';

  try {
    const cityData = await getCityCoords(cityName);
    const weatherData = await fetchWeather(cityData.latitude, cityData.longitude, cityData.name, cityData.country_code);
    updateUI(weatherData, cityData.name, cityData.country_code);
    loadingOverlay.style.display = 'none';
  } catch (err) {
    loadingOverlay.style.display = 'none';
    errorOverlay.style.display = 'flex';
    errorMessage.textContent = err.message;
  }
}

function retryFetch() {
  const city = cityInput.value.trim() || 'New York';
  loadWeather(city);
}

// ===== EVENT LISTENERS =====
searchBtn.addEventListener('click', () => {
  const city = cityInput.value.trim();
  if (city) loadWeather(city);
});

cityInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    const city = cityInput.value.trim();
    if (city) loadWeather(city);
  }
});

// ===== INIT =====
loadWeather('New York');