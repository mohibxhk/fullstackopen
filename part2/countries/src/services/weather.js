import axios from 'axios'

const url = 'https://api.openweathermap.org/data/2.5/weather'
const apiKey = import.meta.env.VITE_WEATHER_API_KEY

const hasKey = Boolean(apiKey)

const getByLocation = ([lat, lon]) =>
  axios
    .get(url, { params: { lat, lon, units: 'metric', appid: apiKey } })
    .then((response) => response.data)

const iconUrl = (icon) => `https://openweathermap.org/img/wn/${icon}@2x.png`

export default { hasKey, getByLocation, iconUrl }
