import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import BlogForm from './BlogForm'

test('sends the written details to the handler', async () => {
  const user = userEvent.setup()
  const onCreate = vi.fn()
  render(<BlogForm onCreate={onCreate} onCancel={() => {}} />)

  await user.type(screen.getByLabelText('title'), 'Forms in React')
  await user.type(screen.getByLabelText('author'), 'Bilal')
  await user.type(screen.getByLabelText('url'), 'https://example.com/forms')
  await user.click(screen.getByRole('button', { name: 'create' }))

  expect(onCreate).toHaveBeenCalledTimes(1)
  expect(onCreate).toHaveBeenCalledWith({
    title: 'Forms in React',
    author: 'Bilal',
    url: 'https://example.com/forms',
  })
})
