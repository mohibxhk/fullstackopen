import { useEffect, useRef, useState } from 'react'

import Filter from './components/Filter'
import Notification from './components/Notification'
import PersonForm from './components/PersonForm'
import Persons from './components/Persons'
import personService from './services/persons'

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [search, setSearch] = useState('')
  const [notification, setNotification] = useState(null)
  const timer = useRef(null)

  const notify = (text, type = 'success') => {
    // a new message should get its full time, so cancel the old timer
    clearTimeout(timer.current)
    setNotification({ text, type })
    timer.current = setTimeout(() => setNotification(null), 5000)
  }

  useEffect(() => {
    personService
      .getAll()
      .then(setPersons)
      .catch(() => notify('Could not load the phonebook from the server', 'error'))
  }, [])

  // the backend explains validation errors in the response body
  const errorText = (error, fallback) => error.response?.data?.error ?? fallback

  const clearForm = () => {
    setNewName('')
    setNewNumber('')
  }

  const dropFromList = (id) => {
    setPersons((current) => current.filter((person) => person.id !== id))
  }

  const changeNumber = (person, number) => {
    const question = `${person.name} is already added to phonebook, replace the old number with a new one?`

    if (!window.confirm(question)) {
      return
    }

    personService
      .update(person.id, { ...person, number })
      .then((updated) => {
        setPersons((current) =>
          current.map((p) => (p.id === updated.id ? updated : p)),
        )
        clearForm()
        notify(`Changed the number of ${updated.name}`)
      })
      .catch((error) => {
        if (error.response?.status === 404) {
          dropFromList(person.id)
          notify(`${person.name} has already been removed from the server`, 'error')
        } else {
          notify(
            errorText(error, `Could not change the number of ${person.name}`),
            'error',
          )
        }
      })
  }

  const addPerson = (event) => {
    event.preventDefault()

    const name = newName.trim()
    const number = newNumber.trim()

    if (!name || !number) {
      notify('Both name and number are needed', 'error')
      return
    }

    const existing = persons.find(
      (person) => person.name.toLowerCase() === name.toLowerCase(),
    )

    if (existing) {
      changeNumber(existing, number)
      return
    }

    personService
      .create({ name, number })
      .then((created) => {
        setPersons((current) => current.concat(created))
        clearForm()
        notify(`Added ${created.name}`)
      })
      .catch((error) =>
        notify(errorText(error, `Could not add ${name}`), 'error'),
      )
  }

  const deletePerson = (person) => {
    if (!window.confirm(`Delete ${person.name}?`)) {
      return
    }

    personService
      .remove(person.id)
      .then(() => {
        dropFromList(person.id)
        notify(`Deleted ${person.name}`)
      })
      .catch((error) => {
        if (error.response?.status === 404) {
          dropFromList(person.id)
          notify(`${person.name} has already been removed from the server`, 'error')
        } else {
          notify(`Could not delete ${person.name}`, 'error')
        }
      })
  }

  const personsToShow = persons.filter((person) =>
    person.name.toLowerCase().includes(search.trim().toLowerCase()),
  )

  return (
    <div>
      <h1>Phonebook</h1>
      <Notification notification={notification} />
      <Filter value={search} onChange={(event) => setSearch(event.target.value)} />

      <h2>Add a new person</h2>
      <PersonForm
        onSubmit={addPerson}
        name={newName}
        onNameChange={(event) => setNewName(event.target.value)}
        number={newNumber}
        onNumberChange={(event) => setNewNumber(event.target.value)}
      />

      <h2>Numbers</h2>
      <Persons persons={personsToShow} onDelete={deletePerson} />
    </div>
  )
}

export default App
