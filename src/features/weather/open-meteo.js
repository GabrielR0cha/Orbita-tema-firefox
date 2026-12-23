// Cliente da Open-Meteo: gratuita para uso não comercial e sem chave.
const FORECAST = "https://api.open-meteo.com/v1/forecast";
const GEOCODE = "https://geocoding-api.open-meteo.com/v1/search";

async function getJson(url, params) {
  const response = await fetch(`${url}?${new URLSearchParams(params)}`);
  if (!response.ok) throw new Error(`Open-Meteo respondeu ${response.status}`);
  return response.json();
}

export const fetchForecast = ({ latitude, longitude }) => getJson(FORECAST, {
  latitude, longitude, timezone: "auto", forecast_days: 4,
  current: "temperature_2m,weather_code,is_day",
  daily: "weather_code,temperature_2m_max,temperature_2m_min"
});

export async function searchCities(name) {
  const { results = [] } = await getJson(GEOCODE, { name, count: 5, language: "pt" });
  return results;
}
