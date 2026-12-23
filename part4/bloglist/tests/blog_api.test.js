const assert = require('node:assert')
const { after, beforeEach, describe, test } = require('node:test')

const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const supertest = require('supertest')

const app = require('../app')
const User = require('../models/user')
const config = require('../utils/config')
const helper = require('./test_helper')

const api = supertest(app)
const missingId = '64b000000000000000000000'

const login = async (username, password) => {
  const response = await api.post('/api/login').send({ username, password })
  return `Bearer ${response.body.token}`
}

let owner
let ownerToken
let otherToken

beforeEach(async () => {
  await helper.clearDatabase()

  owner = await helper.createUser('owner', 'owner-pass')
  await helper.createUser('other', 'other-pass')
  await helper.createBlogsFor(owner)

  ownerToken = await login('owner', 'owner-pass')
  otherToken = await login('other', 'other-pass')
})

after(() => mongoose.connection.close())

describe('listing blogs', () => {
  test('returns all blogs as JSON without a token', async () => {
    const response = await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.length, helper.initialBlogs.length)
  })

  test('names the identifier id', async () => {
    const { body } = await api.get('/api/blogs')

    body.forEach((blog) => {
      assert.ok(blog.id)
      assert.strictEqual(blog._id, undefined)
    })
  })

  test('shows the creator but not the password hash', async () => {
    const { body } = await api.get('/api/blogs')

    assert.strictEqual(body[0].user.username, 'owner')
    assert.strictEqual(body[0].user.passwordHash, undefined)
  })
})

describe('getting one blog', () => {
  test('works with a valid id', async () => {
    const [blog] = await helper.blogsInDb()
    const { body } = await api.get(`/api/blogs/${blog.id}`).expect(200)

    assert.strictEqual(body.title, blog.title)
  })

  test('gives 404 when the blog does not exist', async () => {
    await api.get(`/api/blogs/${missingId}`).expect(404)
  })

  test('gives 400 when the id is malformatted', async () => {
    await api.get('/api/blogs/nonsense').expect(400)
  })
})

describe('adding a blog', () => {
  const newBlog = {
    title: 'Writing a backend',
    author: 'Marco',
    url: 'https://example.com/backend',
    likes: 5,
  }

  const post = (blog, token = ownerToken) =>
    api.post('/api/blogs').set('Authorization', token).send(blog)

  test('saves it and sets the token owner as creator', async () => {
    const { body } = await post(newBlog).expect(201)
    const blogs = await helper.blogsInDb()
    const saved = blogs.find((blog) => blog.id === body.id)
    const user = await User.findById(owner._id)

    assert.strictEqual(blogs.length, helper.initialBlogs.length + 1)
    assert.strictEqual(saved.title, newBlog.title)
    assert.strictEqual(saved.author, newBlog.author)
    assert.strictEqual(saved.url, newBlog.url)
    assert.strictEqual(saved.likes, newBlog.likes)
    assert.strictEqual(body.user.username, 'owner')
    assert.ok(user.blogs.map(String).includes(body.id))
  })

  test('sets likes to 0 when they are missing', async () => {
    const { title, url } = newBlog
    const { body } = await post({ title, url }).expect(201)

    assert.strictEqual(body.likes, 0)
  })

  for (const field of ['title', 'url']) {
    test(`gives 400 when ${field} is missing`, async () => {
      const { body } = await post({ ...newBlog, [field]: undefined }).expect(400)

      assert.match(body.error, new RegExp(`${field} is missing`))
      assert.strictEqual((await helper.blogsInDb()).length, helper.initialBlogs.length)
    })
  }

  test('gives 401 without a token', async () => {
    await api.post('/api/blogs').send(newBlog).expect(401)

    assert.strictEqual((await helper.blogsInDb()).length, helper.initialBlogs.length)
  })

  test('gives 401 with an invalid token', async () => {
    await post(newBlog, 'Bearer nonsense').expect(401)
  })

  test('gives 401 with an expired token', async () => {
    const token = jwt.sign({ id: owner._id.toString() }, config.SECRET, {
      expiresIn: -10,
    })
    const { body } = await post(newBlog, `Bearer ${token}`).expect(401)

    assert.strictEqual(body.error, 'token expired')
  })

  test('gives 401 when the user of the token is gone', async () => {
    await User.deleteOne({ _id: owner._id })
    await post(newBlog).expect(401)
  })
})

describe('changing a blog', () => {
  test('updates the likes', async () => {
    const [blog] = await helper.blogsInDb()
    const { body } = await api
      .put(`/api/blogs/${blog.id}`)
      .send({ likes: blog.likes + 1 })
      .expect(200)

    assert.strictEqual(body.likes, blog.likes + 1)
  })

  test('does not change other fields', async () => {
    const [blog] = await helper.blogsInDb()
    const { body } = await api
      .put(`/api/blogs/${blog.id}`)
      .send({ ...blog, title: 'Changed', likes: 50 })
      .expect(200)

    assert.strictEqual(body.title, blog.title)
    assert.strictEqual(body.likes, 50)
  })

  for (const likes of [undefined, 'many', -1]) {
    test(`gives 400 when likes is ${likes}`, async () => {
      const [blog] = await helper.blogsInDb()
      await api.put(`/api/blogs/${blog.id}`).send({ likes }).expect(400)
    })
  }

  test('gives 404 when the blog does not exist', async () => {
    await api.put(`/api/blogs/${missingId}`).send({ likes: 1 }).expect(404)
  })
})

describe('deleting a blog', () => {
  test('works for the creator', async () => {
    const [blog] = await helper.blogsInDb()

    await api
      .delete(`/api/blogs/${blog.id}`)
      .set('Authorization', ownerToken)
      .expect(204)

    const ids = (await helper.blogsInDb()).map((b) => b.id)
    const user = await User.findById(owner._id)

    assert.ok(!ids.includes(blog.id))
    assert.strictEqual(ids.length, helper.initialBlogs.length - 1)
    assert.ok(!user.blogs.map(String).includes(blog.id))
  })

  test('gives 403 for another user', async () => {
    const [blog] = await helper.blogsInDb()

    await api
      .delete(`/api/blogs/${blog.id}`)
      .set('Authorization', otherToken)
      .expect(403)

    assert.strictEqual((await helper.blogsInDb()).length, helper.initialBlogs.length)
  })

  test('gives 401 without a token', async () => {
    const [blog] = await helper.blogsInDb()

    await api.delete(`/api/blogs/${blog.id}`).expect(401)

    assert.strictEqual((await helper.blogsInDb()).length, helper.initialBlogs.length)
  })

  test('gives 404 when the blog does not exist', async () => {
    await api
      .delete(`/api/blogs/${missingId}`)
      .set('Authorization', ownerToken)
      .expect(404)
  })
})
