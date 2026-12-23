const { test, expect } = require('@playwright/test')

const { users, resetDatabase, login, logout, createBlog } = require('./helper')

const blog = {
  title: 'End to end testing',
  author: 'Marco',
  url: 'https://example.com/e2e',
}

test.beforeEach(async ({ page, request }) => {
  await resetDatabase(request)
  await page.goto('/')
})

test('login form is shown', async ({ page }) => {
  await page.getByRole('link', { name: 'login' }).click()

  await expect(page.getByLabel('username')).toBeVisible()
  await expect(page.getByLabel('password')).toBeVisible()
  await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
})

test.describe('login', () => {
  test('succeeds with the right password and survives a reload', async ({ page }) => {
    await login(page, users.sara)

    await expect(page.getByText('Sara Test logged in')).toBeVisible()
    await expect(page).toHaveURL('/')

    await page.reload()
    await expect(page.getByText('Sara Test logged in')).toBeVisible()
  })

  test('fails with a wrong password', async ({ page }) => {
    await login(page, { ...users.sara, password: 'wrong' })

    await expect(page.getByRole('alert')).toHaveText('invalid username or password')
    await expect(page.getByText('Sara Test logged in')).toBeHidden()
  })

  test('ends with logout, also after a reload', async ({ page }) => {
    await login(page, users.sara)
    await logout(page)
    await expect(page.getByRole('link', { name: 'login' })).toBeVisible()

    await page.reload()
    await expect(page.getByRole('link', { name: 'login' })).toBeVisible()
  })
})

test.describe('when logged in', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, users.sara)
    await expect(page.getByText('Sara Test logged in')).toBeVisible()
  })

  test('a blog can be created', async ({ page }) => {
    await createBlog(page, blog)

    await expect(page).toHaveURL('/')
    await expect(page.getByRole('alert')).toHaveText(`Added ${blog.title}`)
    await expect(page.getByRole('listitem')).toHaveCount(1)
  })

  test('a blog without a title is refused', async ({ page }) => {
    await page.getByRole('link', { name: 'new blog' }).click()
    await page.getByLabel('url').fill(blog.url)
    await page.getByRole('button', { name: 'create' }).click()

    await expect(page.getByRole('alert')).toHaveText('title is missing')
    // the form stays open so that nothing written is lost
    await expect(page.getByLabel('url')).toHaveValue(blog.url)
  })

  test('the user is asked to log in again when the token is not valid', async ({ page }) => {
    await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('bloglistUser'))
      localStorage.setItem('bloglistUser', JSON.stringify({ ...saved, token: 'old' }))
    })
    await page.reload()
    await page.getByRole('link', { name: 'new blog' }).click()
    await page.getByLabel('title').fill(blog.title)
    await page.getByLabel('url').fill(blog.url)
    await page.getByRole('button', { name: 'create' }).click()

    await expect(page.getByRole('alert')).toContainText('log in again')
    await expect(page).toHaveURL('/login')
  })

  test.describe('and a blog exists', () => {
    test.beforeEach(async ({ page }) => {
      await createBlog(page, blog)
    })

    test('it can be liked', async ({ page }) => {
      await page.getByRole('link', { name: blog.title }).click()
      await expect(page.getByText('likes 0')).toBeVisible()

      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('likes 1')).toBeVisible()
      await expect(page.getByText('added by Sara Test')).toBeVisible()

      await page.reload()
      await expect(page.getByText('likes 1')).toBeVisible()
    })

    test('its creator can delete it', async ({ page }) => {
      await page.getByRole('link', { name: blog.title }).click()

      page.once('dialog', (dialog) => dialog.accept())
      await page.getByRole('button', { name: 'delete' }).click()

      await expect(page).toHaveURL('/')
      await expect(page.getByText('No blogs yet')).toBeVisible()
    })

    test('it stays when the delete question is cancelled', async ({ page }) => {
      await page.getByRole('link', { name: blog.title }).click()

      page.once('dialog', (dialog) => dialog.dismiss())
      await page.getByRole('button', { name: 'delete' }).click()

      await expect(page.getByRole('heading', { name: blog.title })).toBeVisible()
    })

    test('another user can like it but does not see the delete button', async ({ page }) => {
      await logout(page)
      await login(page, users.bilal)
      await expect(page.getByText('Bilal Test logged in')).toBeVisible()
      await page.getByRole('link', { name: blog.title }).click()

      await expect(page.getByRole('button', { name: 'like' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'delete' })).toBeHidden()
    })

    test('a visitor sees it without buttons', async ({ page }) => {
      await logout(page)
      await page.getByRole('link', { name: blog.title }).click()

      await expect(page.getByText('likes 0')).toBeVisible()
      await expect(page.getByRole('button', { name: 'like' })).toBeHidden()
      await expect(page.getByRole('button', { name: 'delete' })).toBeHidden()
    })
  })

  test('blogs are ordered by likes, most liked first', async ({ page }) => {
    const likes = { 'First blog': 1, 'Second blog': 3, 'Third blog': 2 }

    for (const [title, count] of Object.entries(likes)) {
      await createBlog(page, { ...blog, title })

      const row = page.getByRole('listitem').filter({ hasText: title })
      await row.getByRole('button', { name: 'view' }).click()

      for (let i = 1; i <= count; i++) {
        await row.getByRole('button', { name: 'like' }).click()
        await expect(row.getByText(`likes ${i}`)).toBeVisible()
      }
    }

    const rows = page.getByRole('listitem')
    await expect(rows).toContainText(['Second blog', 'Third blog', 'First blog'])
  })
})
