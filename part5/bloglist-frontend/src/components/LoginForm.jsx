import { Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { useState } from 'react'

const LoginForm = ({ onLogin }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    const succeeded = await onLogin({ username, password })

    if (!succeeded) {
      setPassword('')
    }
  }

  return (
    <Paper variant="outlined" sx={{ padding: 3, maxWidth: 420 }}>
      <Typography variant="h5" component="h1" gutterBottom>
        Log in to application
      </Typography>
      <Stack component="form" spacing={2} onSubmit={handleSubmit}>
        <TextField
          id="username"
          label="username"
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
        <TextField
          id="password"
          label="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button type="submit" variant="contained">
          login
        </Button>
      </Stack>
    </Paper>
  )
}

export default LoginForm
