import { useState } from 'react'

const anecdotes = [
  'The bug is always in the line you were sure about.',
  'A quick fix on Friday is a long story on Monday.',
  'Deleting code is the cheapest way to make it faster.',
  'If nobody can explain the config file, nobody owns the project.',
  'A test you skip today is a user report tomorrow.',
  'Name it well once, or explain it forever.',
  'It worked on my machine, so we shipped my machine.',
  'Read the error message first, then read it again.',
]

const Button = ({ onClick, text }) => <button onClick={onClick}>{text}</button>

const Anecdote = ({ title, text, votes }) => (
  <div>
    <h1>{title}</h1>
    <p>{text}</p>
    <p>has {votes} votes</p>
  </div>
)

const App = () => {
  const [selected, setSelected] = useState(0)
  const [votes, setVotes] = useState(Array(anecdotes.length).fill(0))

  const showRandom = () => {
    setSelected(Math.floor(Math.random() * anecdotes.length))
  }

  const vote = () => {
    // state must not be changed directly, so update a copy
    const copy = [...votes]
    copy[selected] += 1
    setVotes(copy)
  }

  // on a tie, indexOf picks the first one
  const mostVotes = Math.max(...votes)
  const winner = votes.indexOf(mostVotes)

  return (
    <div>
      <Anecdote
        title="Anecdote of the day"
        text={anecdotes[selected]}
        votes={votes[selected]}
      />
      <Button onClick={vote} text="vote" />
      <Button onClick={showRandom} text="next anecdote" />

      {mostVotes === 0 ? (
        <p>No votes yet</p>
      ) : (
        <Anecdote
          title="Anecdote with most votes"
          text={anecdotes[winner]}
          votes={mostVotes}
        />
      )}
    </div>
  )
}

export default App
