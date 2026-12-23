import { Box, Button, Link, Paper, Stack, Typography } from '@mui/material'
import { useState } from 'react'
import { Link as RouterLink } from 'react-router'

import BlogUrl from './BlogUrl'

// One row in the list of all blogs
const Blog = ({ blog, canLike, onLike }) => {
  const [open, setOpen] = useState(false)

  return (
    <Paper
      variant="outlined"
      component="li"
      className="blog"
      sx={{ padding: 2, listStyle: 'none' }}
    >
      <Stack
        direction="row"
        spacing={2}
        sx={{ justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Typography sx={{ overflowWrap: 'anywhere' }}>
          <Link component={RouterLink} to={`/blogs/${blog.id}`}>
            {blog.title}
          </Link>{' '}
          <span>{blog.author}</span>
        </Typography>
        <Button size="small" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? 'hide' : 'view'}
        </Button>
      </Stack>

      {open && (
        <Box sx={{ marginTop: 1, overflowWrap: 'anywhere' }}>
          <BlogUrl url={blog.url} />
          <Box>
            <span>likes {blog.likes}</span>{' '}
            {canLike && (
              <Button size="small" onClick={() => onLike(blog)}>
                like
              </Button>
            )}
          </Box>
          {blog.user && (
            <Typography variant="body2" color="text.secondary">
              added by {blog.user.name || blog.user.username}
            </Typography>
          )}
        </Box>
      )}
    </Paper>
  )
}

export default Blog
