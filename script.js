// API Configuration
const API_KEY = 'FFL22XZYSCP2UYWFJVDT2TBUB'; 
const API_BASE = 'https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline';

// State
let currentUnit = 'celsius';
let weatherData = null;

// DOM Elements
const searchForm = document.getElementById('searchForm');
const locationInput = document.getElementById('locationInput');
const loading = document.getElementById('loading');
const weatherDisplay = document.getElementById('weatherDisplay');
const errorDiv = document.getElementById('error');
const unitButtons = document.querySelectorAll('.unit-btn');

// Event Listeners
searchForm.addEventListener('submit', handleSearch);
unitButtons.forEach(btn => {
    btn.addEventListener('click', () => toggleUnit(btn.dataset.unit));
});

// Fetch weather data from API
async function fetchWeatherData(location) {
    const unit = currentUnit === 'celsius' ? 'metric' : 'us';
    const url = `${API_BASE}/${encodeURIComponent(location)}?unitGroup=${unit}&key=${API_KEY}&contentType=json`;
    
    console.log('Fetching weather from:', url); // Debug log
    
    const response = await fetch(url);
    
    if (!response.ok) {
        throw new Error('Location not found or API error');
    }
    
    return await response.json();
}

// Process API data
function processWeatherData(data) {
    const current = data.currentConditions;
    const today = data.days[0];
    
    return {
        location: data.resolvedAddress,
        current: {
            temp: Math.round(current.temp),
            feelsLike: Math.round(current.feelslike),
            condition: current.conditions,
            humidity: current.humidity,
            windSpeed: Math.round(current.windspeed),
            uvIndex: current.uvindex
        },
        forecast: data.days.slice(0, 7).map(day => ({
            date: formatDate(day.datetime),
            tempMax: Math.round(day.tempmax),
            tempMin: Math.round(day.tempmin),
            condition: day.conditions
        }))
    };
}

// Handle search form submission
async function handleSearch(e) {
    e.preventDefault();
    
    const location = locationInput.value.trim();
    if (!location) return;

    showLoading();
    hideError();

    try {
        const data = await fetchWeatherData(location);
        console.log('Raw API data:', data); // Console log as requested
        
        weatherData = processWeatherData(data);
        console.log('Processed data:', weatherData); // Console log processed data
        
        displayWeather(weatherData);
        updateBackground(weatherData.current.condition);
    } catch (error) {
        showError('Could not find location. Please try again.');
        console.error('Error fetching weather:', error);
    } finally {
        hideLoading();
    }
}

// Display weather data
function displayWeather(data) {
    const unit = currentUnit === 'celsius' ? '°C' : '°F';
    
    document.getElementById('locationName').textContent = data.location;
    document.getElementById('condition').textContent = data.current.condition;
    document.getElementById('temperature').textContent = `${data.current.temp}${unit}`;
    document.getElementById('feelsLike').textContent = `${data.current.feelsLike}${unit}`;
    document.getElementById('humidity').textContent = `${data.current.humidity}%`;
    document.getElementById('windSpeed').textContent = currentUnit === 'celsius' 
        ? `${data.current.windSpeed} km/h` 
        : `${data.current.windSpeed} mph`;
    document.getElementById('uvIndex').textContent = data.current.uvIndex;

    // Display forecast
    const forecastContainer = document.getElementById('forecastDays');
    forecastContainer.innerHTML = data.forecast.map(day => `
        <div class="forecast-day">
            <div class="forecast-date">${day.date}</div>
            <div class="forecast-temp">${day.tempMax}° / ${day.tempMin}°</div>
            <div class="forecast-condition">${day.condition}</div>
        </div>
    `).join('');

    weatherDisplay.classList.add('show');
}

// Toggle temperature unit
function toggleUnit(unit) {
    if (currentUnit === unit) return;
    
    currentUnit = unit;
    
    unitButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.unit === unit);
    });

    if (weatherData) {
        const location = locationInput.value.trim();
        fetchWeatherData(location).then(data => {
            weatherData = processWeatherData(data);
            displayWeather(weatherData);
        });
    }
}

// Update background based on weather condition
function updateBackground(condition) {
    const body = document.body;
    const lower = condition.toLowerCase();
    
    if (lower.includes('clear') || lower.includes('sun')) {
        body.style.background = 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)';
    } else if (lower.includes('cloud')) {
        body.style.background = 'linear-gradient(135deg, #a8c0ff 0%, #3f2b96 100%)';
    } else if (lower.includes('rain') || lower.includes('drizzle')) {
        body.style.background = 'linear-gradient(135deg, #4b79a1 0%, #283e51 100%)';
    } else if (lower.includes('snow')) {
        body.style.background = 'linear-gradient(135deg, #e6dada 0%, #274046 100%)';
    } else if (lower.includes('thunder') || lower.includes('storm')) {
        body.style.background = 'linear-gradient(135deg, #434343 0%, #000000 100%)';
    } else {
        body.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    }
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

function showLoading() {
    loading.classList.add('show');
    weatherDisplay.classList.remove('show');
}

function hideLoading() {
    loading.classList.remove('show');
}

function showError(message) {
    errorDiv.textContent = message;
    errorDiv.classList.add('show');
}

function hideError() {
    errorDiv.classList.remove('show');
}

