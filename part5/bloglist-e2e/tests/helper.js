const { expect } = require('@playwright/test')

const users = {
  sara: { username: 'sara', name: 'Sara Test', password: 'sara-password' },
  bilal: { username: 'bilal', name: 'Bilal Test', password: 'bilal-password' },
}

const resetDatabase = async (request) => {
  const reset = await request.post('/api/testing/reset')
  expect(reset.status()).toBe(204)

  for (const user of Object.values(users)) {
    const created = await request.post('/api/users', { data: user })
    expect(created.status()).toBe(201)
  }
}

const login = async (page, { username, password }) => {
  await page.goto('/login')
  await page.getByLabel('username').fill(username)
  await page.getByLabel('password').fill(password)
  await page.getByRole('button', { name: 'login' }).click()
}

const logout = (page) => page.getByRole('button', { name: 'logout' }).click()

const createBlog = async (page, { title, author, url }) => {
  await page.getByRole('link', { name: 'new blog' }).click()
  await page.getByLabel('title').fill(title)
  await page.getByLabel('author').fill(author)
  await page.getByLabel('url').fill(url)
  await page.getByRole('button', { name: 'create' }).click()
  await expect(page.getByRole('link', { name: title })).toBeVisible()
}

module.exports = { users, resetDatabase, login, logout, createBlog }
