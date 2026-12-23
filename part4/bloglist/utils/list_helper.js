const dummy = () => 1

const totalLikes = (blogs) => blogs.reduce((sum, blog) => sum + blog.likes, 0)

const favoriteBlog = (blogs) =>
  blogs.reduce(
    (best, blog) => (best === null || blog.likes > best.likes ? blog : best),
    null,
  )

// Adds up a value for every author and returns the author with the largest sum.
// Returns null when there are no blogs.
const topAuthor = (blogs, valueOf) => {
  const sums = new Map()

  blogs.forEach((blog) => {
    sums.set(blog.author, (sums.get(blog.author) ?? 0) + valueOf(blog))
  })

  return [...sums].reduce(
    (best, entry) => (best === null || entry[1] > best[1] ? entry : best),
    null,
  )
}

const mostBlogs = (blogs) => {
  const top = topAuthor(blogs, () => 1)
  return top && { author: top[0], blogs: top[1] }
}

const mostLikes = (blogs) => {
  const top = topAuthor(blogs, (blog) => blog.likes)
  return top && { author: top[0], likes: top[1] }
}

module.exports = { dummy, totalLikes, favoriteBlog, mostBlogs, mostLikes }
