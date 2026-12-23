import { useEffect, useState } from 'react'

import Results from './components/Results'
import countryService from './services/countries'

const App = () => {
  const [countries, setCountries] = useState(null)
  const [failed, setFailed] = useState(false)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    countryService
      .getAll()
      .then(setCountries)
      .catch(() => setFailed(true))
  }, [])

  const handleSearch = (event) => {
    setSearch(event.target.value)
    setSelected(null)
  }

  if (failed) {
    return <p>Could not load the countries</p>
  }

  if (!countries) {
    return <p>Loading countries...</p>
  }

  const query = search.trim().toLowerCase()
  const matches = selected
    ? [selected]
    : countries.filter((country) =>
        country.name.common.toLowerCase().includes(query),
      )

  return (
    <div>
      <h1>Countries</h1>
      <label>
        find countries: <input value={search} onChange={handleSearch} />
      </label>
      {(query || selected) && <Results countries={matches} onShow={setSelected} />}
    </div>
  )
}

export default App
