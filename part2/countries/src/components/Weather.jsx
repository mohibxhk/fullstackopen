import { useEffect, useState } from 'react'

import weatherService from '../services/weather'

const Weather = ({ city, location }) => {
  const [weather, setWeather] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!weatherService.hasKey) {
      return
    }

    // ignore the answer if the user has already moved to another country
    let ignore = false

    weatherService
      .getByLocation(location)
      .then((data) => {
        if (!ignore) setWeather(data)
      })
      .catch(() => {
        if (!ignore) setFailed(true)
      })

    return () => {
      ignore = true
    }
  }, [location])

  const content = () => {
    if (!weatherService.hasKey) {
      return <p>Set VITE_WEATHER_API_KEY to see the weather</p>
    }
    if (failed) {
      return <p>Could not load the weather</p>
    }
    if (!weather) {
      return <p>Loading the weather...</p>
    }

    const { icon, description } = weather.weather[0]

    return (
      <>
        <p>temperature {weather.main.temp} °C</p>
        <img src={weatherService.iconUrl(icon)} alt={description} />
        <p>wind {weather.wind.speed} m/s</p>
      </>
    )
  }

  return (
    <div>
      <h3>Weather in {city}</h3>
      {content()}
    </div>
  )
}

export default Weather
