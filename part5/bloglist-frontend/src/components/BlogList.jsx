import { Stack, Typography } from '@mui/material'

import Blog from './Blog'

const BlogList = ({ blogs, user, onLike }) => {
  const byLikes = [...blogs].sort((a, b) => b.likes - a.likes)

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        Blogs
      </Typography>
      {byLikes.length === 0 ? (
        <Typography>No blogs yet</Typography>
      ) : (
        <Stack component="ul" spacing={1} sx={{ padding: 0, margin: 0 }}>
          {byLikes.map((blog) => (
            <Blog
              key={blog.id}
              blog={blog}
              canLike={user !== null}
              onLike={onLike}
            />
          ))}
        </Stack>
      )}
    </>
  )
}

export default BlogList
