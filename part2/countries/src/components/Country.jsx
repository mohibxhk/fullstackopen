import Weather from './Weather'

const Country = ({ country }) => {
  const capitals = country.capital ?? []
  const languages = Object.entries(country.languages ?? {})
  const location = country.capitalInfo?.latlng

  return (
    <div>
      <h2>{country.name.common}</h2>
      <p>capital: {capitals.join(', ') || 'none'}</p>
      <p>area: {country.area} km²</p>

      <h3>Languages</h3>
      {languages.length === 0 ? (
        <p>none listed</p>
      ) : (
        <ul>
          {languages.map(([code, language]) => (
            <li key={code}>{language}</li>
          ))}
        </ul>
      )}

      <img
        src={country.flags.png}
        alt={country.flags.alt || `Flag of ${country.name.common}`}
        width="200"
      />

      {capitals.length > 0 && location && (
        <Weather city={capitals[0]} location={location} />
      )}
    </div>
  )
}

export default Country
