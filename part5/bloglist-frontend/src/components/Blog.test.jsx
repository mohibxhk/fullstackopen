import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'

import Blog from './Blog'

const blog = {
  id: 'b1',
  title: 'Testing components',
  author: 'Sara',
  url: 'https://example.com/components',
  likes: 12,
  user: { id: 'u1', username: 'sara', name: 'Sara' },
}

const renderBlog = (props) =>
  render(
    <MemoryRouter>
      <Blog blog={blog} canLike={true} onLike={() => {}} {...props} />
    </MemoryRouter>,
  )

test('shows title and author, but not url or likes by default', () => {
  renderBlog()

  expect(screen.getByText(blog.title)).toBeVisible()
  expect(screen.getByText(blog.author)).toBeVisible()
  expect(screen.queryByText(blog.url)).toBeNull()
  expect(screen.queryByText('likes 12')).toBeNull()
})

test('shows url and likes after clicking view, and hides them again', async () => {
  const user = userEvent.setup()
  renderBlog()

  await user.click(screen.getByRole('button', { name: 'view' }))
  expect(screen.getByText(blog.url)).toBeVisible()
  expect(screen.getByText('likes 12')).toBeVisible()

  await user.click(screen.getByRole('button', { name: 'hide' }))
  expect(screen.queryByText(blog.url)).toBeNull()
})

test('calls the handler twice when like is clicked twice', async () => {
  const user = userEvent.setup()
  const onLike = vi.fn()
  renderBlog({ onLike })

  await user.click(screen.getByRole('button', { name: 'view' }))
  await user.click(screen.getByRole('button', { name: 'like' }))
  await user.click(screen.getByRole('button', { name: 'like' }))

  expect(onLike).toHaveBeenCalledTimes(2)
})
