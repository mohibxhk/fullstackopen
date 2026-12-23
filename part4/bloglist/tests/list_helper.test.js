const assert = require('node:assert')
const { describe, test } = require('node:test')

const listHelper = require('../utils/list_helper')

const blogs = [
  { title: 'Small functions', author: 'Sara', url: 'https://example.com/1', likes: 4 },
  { title: 'Reading logs', author: 'Bilal', url: 'https://example.com/2', likes: 15 },
  { title: 'Naming things', author: 'Sara', url: 'https://example.com/3', likes: 2 },
  { title: 'Slow queries', author: 'Marco', url: 'https://example.com/4', likes: 9 },
  { title: 'Fewer meetings', author: 'Sara', url: 'https://example.com/5', likes: 0 },
  { title: 'Cache or not', author: 'Marco', url: 'https://example.com/6', likes: 7 },
]
const oneBlog = [blogs[0]]

test('dummy returns one', () => {
  assert.strictEqual(listHelper.dummy([]), 1)
})

describe('total likes', () => {
  test('of an empty list is zero', () => {
    assert.strictEqual(listHelper.totalLikes([]), 0)
  })

  test('of one blog equals its likes', () => {
    assert.strictEqual(listHelper.totalLikes(oneBlog), 4)
  })

  test('of a bigger list is the sum', () => {
    assert.strictEqual(listHelper.totalLikes(blogs), 37)
  })
})

describe('favorite blog', () => {
  test('of an empty list is null', () => {
    assert.strictEqual(listHelper.favoriteBlog([]), null)
  })

  test('of one blog is that blog', () => {
    assert.deepStrictEqual(listHelper.favoriteBlog(oneBlog), blogs[0])
  })

  test('of a bigger list has the most likes', () => {
    assert.deepStrictEqual(listHelper.favoriteBlog(blogs), blogs[1])
  })
})

describe('most blogs', () => {
  test('of an empty list is null', () => {
    assert.strictEqual(listHelper.mostBlogs([]), null)
  })

  test('of one blog is its author', () => {
    assert.deepStrictEqual(listHelper.mostBlogs(oneBlog), { author: 'Sara', blogs: 1 })
  })

  test('of a bigger list is the busiest author', () => {
    assert.deepStrictEqual(listHelper.mostBlogs(blogs), { author: 'Sara', blogs: 3 })
  })
})

describe('most likes', () => {
  test('of an empty list is null', () => {
    assert.strictEqual(listHelper.mostLikes([]), null)
  })

  test('of one blog is its author', () => {
    assert.deepStrictEqual(listHelper.mostLikes(oneBlog), { author: 'Sara', likes: 4 })
  })

  test('adds up the likes of each author', () => {
    // Bilal has the best single blog, but Marco has more likes in total
    assert.deepStrictEqual(listHelper.mostLikes(blogs), { author: 'Marco', likes: 16 })
  })
})
