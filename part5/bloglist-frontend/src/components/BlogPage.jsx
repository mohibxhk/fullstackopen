import {
  Button,
  Card,
  CardActions,
  CardContent,
  Typography,
} from '@mui/material'

import BlogUrl from './BlogUrl'

// The page of a single blog
const BlogPage = ({ blog, user, onLike, onDelete }) => {
  if (!blog) {
    return <Typography>Blog not found</Typography>
  }

  const isCreator = user !== null && blog.user?.username === user.username

  return (
    <Card variant="outlined">
      <CardContent sx={{ overflowWrap: 'anywhere' }}>
        <Typography variant="h4" component="h1">
          {blog.title}
        </Typography>
        <Typography variant="h6" component="p" color="text.secondary" gutterBottom>
          {blog.author}
        </Typography>
        <BlogUrl url={blog.url} />
        <Typography sx={{ marginTop: 2 }}>likes {blog.likes}</Typography>
        {blog.user && (
          <Typography variant="body2" color="text.secondary">
            added by {blog.user.name || blog.user.username}
          </Typography>
        )}
      </CardContent>
      {user && (
        <CardActions>
          <Button variant="contained" onClick={() => onLike(blog)}>
            like
          </Button>
          {isCreator && (
            <Button color="error" onClick={() => onDelete(blog)}>
              delete
            </Button>
          )}
        </CardActions>
      )}
    </Card>
  )
}

export default BlogPage
