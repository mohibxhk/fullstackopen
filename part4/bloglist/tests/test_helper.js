const bcrypt = require('bcrypt')

const Blog = require('../models/blog')
const User = require('../models/user')

const initialBlogs = [
  { title: 'Learning to test', author: 'Sara', url: 'https://example.com/test', likes: 3 },
  { title: 'Tokens explained', author: 'Bilal', url: 'https://example.com/token', likes: 8 },
]

const clearDatabase = async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})
  // the unique index has to exist before the uniqueness tests run
  await User.init()
}

const createUser = async (username, password) => {
  const passwordHash = await bcrypt.hash(password, 4)
  return new User({ username, name: `Name of ${username}`, passwordHash }).save()
}

const createBlogsFor = async (user) => {
  const blogs = await Blog.insertMany(
    initialBlogs.map((blog) => ({ ...blog, user: user._id })),
  )
  user.blogs = blogs.map((blog) => blog._id)
  await user.save()
}

const blogsInDb = async () => (await Blog.find({})).map((blog) => blog.toJSON())

const usersInDb = async () => (await User.find({})).map((user) => user.toJSON())

module.exports = {
  initialBlogs,
  clearDatabase,
  createUser,
  createBlogsFor,
  blogsInDb,
  usersInDb,
}
