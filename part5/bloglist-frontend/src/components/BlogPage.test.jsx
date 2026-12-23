import { render, screen } from '@testing-library/react'

import BlogPage from './BlogPage'

const blog = {
  id: 'b1',
  title: 'One page per blog',
  author: 'Marco',
  url: 'https://example.com/page',
  likes: 7,
  user: { id: 'u1', username: 'creator', name: 'The Creator' },
}

const renderPage = (user, shownBlog = blog) =>
  render(
    <BlogPage
      blog={shownBlog}
      user={user}
      onLike={() => {}}
      onDelete={() => {}}
    />,
  )

test('shows the information but no buttons when logged out', () => {
  renderPage(null)

  expect(screen.getByText(blog.title)).toBeVisible()
  expect(screen.getByText(blog.author)).toBeVisible()
  expect(screen.getByText(blog.url)).toBeVisible()
  expect(screen.getByText('likes 7')).toBeVisible()
  expect(screen.queryAllByRole('button')).toHaveLength(0)
})

test('shows only the like button to other users', () => {
  renderPage({ username: 'someone' })

  expect(screen.getByRole('button', { name: 'like' })).toBeVisible()
  expect(screen.queryByRole('button', { name: 'delete' })).toBeNull()
})

test('shows also the delete button to the creator', () => {
  renderPage({ username: 'creator' })

  expect(screen.getByRole('button', { name: 'like' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'delete' })).toBeVisible()
})

test('does not make a link of a url that is not a web address', () => {
  renderPage(null, { ...blog, url: 'javascript:alert(1)' })

  expect(screen.getByText('javascript:alert(1)')).toBeVisible()
  expect(screen.queryByRole('link')).toBeNull()
})
