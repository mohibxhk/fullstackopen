import { Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { useState } from 'react'

const BlogForm = ({ onCreate, onCancel }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    onCreate({ title, author, url })
  }

  return (
    <Paper variant="outlined" sx={{ padding: 3, maxWidth: 560 }}>
      <Typography variant="h5" component="h1" gutterBottom>
        Create a new blog
      </Typography>
      <Stack component="form" spacing={2} onSubmit={handleSubmit}>
        <TextField
          id="title"
          label="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <TextField
          id="author"
          label="author"
          value={author}
          onChange={(event) => setAuthor(event.target.value)}
        />
        <TextField
          id="url"
          label="url"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
        />
        <Stack direction="row" spacing={1}>
          <Button type="submit" variant="contained">
            create
          </Button>
          <Button type="button" onClick={onCancel}>
            cancel
          </Button>
        </Stack>
      </Stack>
    </Paper>
  )
}

export default BlogForm
