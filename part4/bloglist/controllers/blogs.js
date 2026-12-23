const blogsRouter = require('express').Router()

const Blog = require('../models/blog')
const User = require('../models/user')
const { userExtractor } = require('../utils/middleware')

const creatorFields = { username: 1, name: 1 }

blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user', creatorFields)
  response.json(blogs)
})

blogsRouter.get('/:id', async (request, response) => {
  const blog = await Blog.findById(request.params.id).populate(
    'user',
    creatorFields,
  )

  if (!blog) {
    return response.status(404).json({ error: 'blog not found' })
  }

  response.json(blog)
})

blogsRouter.post('/', userExtractor, async (request, response) => {
  const { title, author, url, likes } = request.body ?? {}
  const { user } = request

  const blog = await new Blog({
    title,
    author,
    url,
    likes,
    user: user._id,
  }).save()

  await User.updateOne({ _id: user._id }, { $push: { blogs: blog._id } })

  response.status(201).json(await blog.populate('user', creatorFields))
})

// Anyone can like a blog, so only the likes can be changed here
blogsRouter.put('/:id', async (request, response) => {
  const { likes } = request.body ?? {}

  if (typeof likes !== 'number') {
    return response.status(400).json({ error: 'likes must be a number' })
  }

  const blog = await Blog.findByIdAndUpdate(
    request.params.id,
    { likes },
    { returnDocument: 'after', runValidators: true },
  ).populate('user', creatorFields)

  if (!blog) {
    return response.status(404).json({ error: 'blog not found' })
  }

  response.json(blog)
})

blogsRouter.delete('/:id', userExtractor, async (request, response) => {
  const { user } = request
  const blog = await Blog.findById(request.params.id)

  if (!blog) {
    return response.status(404).json({ error: 'blog not found' })
  }

  if (blog.user?.toString() !== user._id.toString()) {
    return response
      .status(403)
      .json({ error: 'only the creator can delete a blog' })
  }

  await blog.deleteOne()
  await User.updateOne({ _id: user._id }, { $pull: { blogs: blog._id } })

  response.status(204).end()
})

module.exports = blogsRouter
