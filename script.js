// const cityInput = document.querySelector('.city-input');
// const searchButton = document.querySelector('.search-button');

// const weatherInforSection = document.querySelector('.weather-infor');
// const notFoundSection = document.querySelector('.not-found');
// const searchCitySection = document.querySelector('.search-city');

// const apiKey = '302462f81ff9a64a73ec7485b328cbb8'
// searchButton.addEventListener('click', () => {
//     if (cityInput.value.trim() != '') {
//         updateWeatherInfo(cityInput.value)
//         cityInput.value = ''
//         cityInput.blur()
//     }
// })

// cityInput.addEventListener('keydown', (event) => {
//     if (event.key == 'enter' &&
//         cityInput.value.trim() != ''
//     ) {
//         updateWeatherInfo(cityInput.value)
//         cityInput.value = ''
//         cityInput.blur()
//     }
// })

//  async function getFetchData(endPoint, city) {
//     const apiUrl = 'https://api.openweathermap.org/data/2.5/${endPoint}?q=${city}&appid=${apiKey}'
    
//     const response = await fetch(apiUrl)
//     return response.json()
// }
//  async function updateWeatherInfo(city) {
//     const weatherData =  await getFetchData('weather', city)

//     if (weatherData.code  != 200) {
//         showDisplaysection(notFoundSection)
//         return
//     }
//     // console.log(weatherData)
//     showDisplaysection(weatherInforSection)

// }

// function showDisplaysection(section) {
//     [weatherInforSection, searchCitySection, notFoundSection]
//         .forEach(section =>  section.style.display = 'none')

//     section.style.display = 'flex'
// }

const cityInput = document.querySelector('.city-input');
const searchButton = document.querySelector('.search-button');

const weatherInforSection = document.querySelector('.weather-infor');
const notFoundSection = document.querySelector('.not-found');
const searchCitySection = document.querySelector('.search-city');

const countryText = document.querySelector('.country-text');
const currentDateText = document.querySelector('.current-date-text');
const tempText = document.querySelector('.temp-text');
const conditionText = document.querySelector('.condition-text');
const humidityValue = document.querySelector('.humidity-value');
const windValue = document.querySelector('.wind-value');
const weatherIcon = document.querySelector('.weather-icon');
const forecastItemContainer = document.querySelector('.forecast-item-container');

const apiKey = '302462f81ff9a64a73ec7485b328cbb8';

searchButton.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city !== '') {
        updateWeatherInfo(city);
        cityInput.value = '';
        cityInput.blur();
    }
});

cityInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city !== '') {
            updateWeatherInfo(city);
            cityInput.value = '';
            cityInput.blur();
        }
    }
});

async function getFetchData(endPoint, params) {
    const apiUrl = `https://api.openweathermap.org/data/2.5/${endPoint}?${params}&units=metric&appid=${apiKey}`;

    const response = await fetch(apiUrl);
    if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(`API error ${response.status}: ${errorBody.message || response.statusText}`);
    }

    return response.json();
}

async function getForecastData(lat, lon) {
    return getFetchData('forecast', `lat=${lat}&lon=${lon}`);
}

function renderForecastCards(forecastData) {
    forecastItemContainer.innerHTML = '';

    const dailyMap = new Map();

    for (const entry of forecastData.list) {
        const dateKey = entry.dt_txt.split(' ')[0];
        if (!dailyMap.has(dateKey) && entry.dt_txt.includes('12:00:00')) {
            dailyMap.set(dateKey, entry);
        }
    }

    if (dailyMap.size < 5) {
        // fallback: first 5 distinct dates
        const fallbackMap = new Map();
        for (const entry of forecastData.list) {
            const dateKey = entry.dt_txt.split(' ')[0];
            if (!fallbackMap.has(dateKey)) {
                fallbackMap.set(dateKey, entry);
            }
            if (fallbackMap.size >= 5) break;
        }
        dailyMap.clear();
        for (const [dateKey, entry] of fallbackMap.entries()) {
            dailyMap.set(dateKey, entry);
        }
    }

    const dailyEntries = Array.from(dailyMap.entries()).slice(0, 5);

    dailyEntries.forEach(([dateKey, entry]) => {
        const forecastDate = new Date(dateKey).toLocaleDateString('en-US', {
            weekday: 'short',
            day: 'numeric',
            month: 'short'
        });

        const temp = entry.main?.temp ?? '--';
        const weather = entry.weather && entry.weather[0] ? entry.weather[0] : { icon: '', main: '' };
        const iconUrl = weather.icon ? `https://openweathermap.org/img/wn/${weather.icon}@2x.png` : '';

        const card = document.createElement('div');
        card.classList.add('forecast-item');

        const dateEl = document.createElement('h5');
        dateEl.classList.add('forecast-date');
        dateEl.textContent = forecastDate;

        const imgEl = document.createElement('img');
        imgEl.classList.add('forecast-item-img');
        imgEl.src = iconUrl || 'asset/weather/clouds.svg';
        imgEl.alt = weather.main || 'forecast'

        const tempEl = document.createElement('h5');
        tempEl.classList.add('forecast-temp');
        tempEl.textContent = `${Math.round(temp)} °C`;

        card.append(dateEl, imgEl, tempEl);
        forecastItemContainer.appendChild(card);
    });
}

async function updateWeatherInfo(city) {
    try {
        const weatherData = await getFetchData('weather', `q=${encodeURIComponent(city)}`);

        if (weatherData.cod !== 200 && weatherData.cod !== '200') {
            showDisplaysection(notFoundSection);
            return;
        }

        const {
            name,
            main: { temp, humidity },
            weather,
            wind: { speed },
            coord: { lat, lon }
        } = weatherData;

        const condition = weather && weather[0] ? weather[0].main : 'N/A';
        const iconCode = weather && weather[0] ? weather[0].icon : null;

        countryText.textContent = name;
        currentDateText.textContent = new Date().toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
        tempText.textContent = `${Math.round(temp)} °C`;
        conditionText.textContent = condition;
        humidityValue.textContent = `${humidity}%`;
        windValue.textContent = `${speed} m/s`;

        if (iconCode) {
            weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
            weatherIcon.alt = condition;
        }

        showDisplaysection(weatherInforSection);

        const forecastData = await getForecastData(lat, lon);
        renderForecastCards(forecastData);

    } catch (error) {
        console.error('Weather fetch failed:', error);
        forecastItemContainer.innerHTML = '';
        showDisplaysection(notFoundSection);
    }
}

function showDisplaysection(section) {
    [weatherInforSection, searchCitySection, notFoundSection].forEach((sec) => {
        sec.style.display = 'none';
    });

    section.style.display = 'flex';
}