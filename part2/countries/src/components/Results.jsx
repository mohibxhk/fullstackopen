import Country from './Country'

const Results = ({ countries, onShow }) => {
  if (countries.length === 0) {
    return <p>No country matches the search</p>
  }

  if (countries.length > 10) {
    return <p>Too many matches, write a more specific search</p>
  }

  if (countries.length === 1) {
    return <Country key={countries[0].cca3} country={countries[0]} />
  }

  return (
    <ul>
      {countries.map((country) => (
        <li key={country.cca3}>
          {country.name.common}{' '}
          <button onClick={() => onShow(country)}>show</button>
        </li>
      ))}
    </ul>
  )
}

export default Results
