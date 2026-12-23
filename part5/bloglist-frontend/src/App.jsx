import { Container, Link, Typography } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import {
  Link as RouterLink,
  Route,
  Routes,
  useMatch,
  useNavigate,
} from 'react-router'

import BlogForm from './components/BlogForm'
import BlogList from './components/BlogList'
import BlogPage from './components/BlogPage'
import LoginForm from './components/LoginForm'
import NavBar from './components/NavBar'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'
import session from './utils/session'

const App = () => {
  const [blogs, setBlogs] = useState(null)
  const [user, setUser] = useState(session.load)
  const [notification, setNotification] = useState(null)
  const timer = useRef(null)
  const navigate = useNavigate()
  const match = useMatch('/blogs/:id')

  const notify = (text, type = 'success') => {
    clearTimeout(timer.current)
    setNotification({ text, type })
    timer.current = setTimeout(() => setNotification(null), 5000)
  }

  useEffect(() => {
    blogService
      .getAll()
      .then(setBlogs)
      .catch(() => {
        setBlogs([])
        notify('Could not load the blogs', 'error')
      })
  }, [])

  const endSession = () => {
    session.clear()
    setUser(null)
  }

  const handleError = (error, fallback) => {
    const message = error.response?.data?.error

    // a login lasts only one hour, after that the backend refuses the token
    if (user && error.response?.status === 401) {
      endSession()
      navigate('/login')
      notify('Your login is no longer valid, please log in again', 'error')
      return
    }

    notify(message ?? fallback, 'error')
  }

  const login = async (credentials) => {
    try {
      const loggedIn = await loginService.login(credentials)
      session.save(loggedIn)
      setUser(loggedIn)
      navigate('/')
      notify(`Welcome ${loggedIn.name || loggedIn.username}`)
      return true
    } catch (error) {
      handleError(error, 'Could not log in')
      return false
    }
  }

  const logout = () => {
    endSession()
    navigate('/')
    notify('Logged out')
  }

  const createBlog = async (newBlog) => {
    try {
      const created = await blogService.create(newBlog, user.token)
      setBlogs((current) => current.concat(created))
      navigate('/')
      notify(`Added ${created.title}`)
    } catch (error) {
      handleError(error, 'Could not add the blog')
    }
  }

  const likeBlog = async (blog) => {
    try {
      const updated = await blogService.setLikes(blog.id, blog.likes + 1)
      setBlogs((current) =>
        current.map((b) => (b.id === updated.id ? updated : b)),
      )
    } catch (error) {
      handleError(error, 'Could not like the blog')
    }
  }

  const deleteBlog = async (blog) => {
    if (!window.confirm(`Delete ${blog.title}?`)) {
      return
    }

    try {
      await blogService.remove(blog.id, user.token)
      setBlogs((current) => current.filter((b) => b.id !== blog.id))
      navigate('/')
      notify(`Deleted ${blog.title}`)
    } catch (error) {
      handleError(error, 'Could not delete the blog')
    }
  }

  const pages = () => {
    if (blogs === null) {
      return <Typography>Loading...</Typography>
    }

    return (
      <Routes>
        <Route
          path="/"
          element={<BlogList blogs={blogs} user={user} onLike={likeBlog} />}
        />
        <Route
          path="/blogs/:id"
          element={
            <BlogPage
              blog={blogs.find((blog) => blog.id === match?.params.id)}
              user={user}
              onLike={likeBlog}
              onDelete={deleteBlog}
            />
          }
        />
        <Route
          path="/create"
          element={
            user ? (
              <BlogForm onCreate={createBlog} onCancel={() => navigate('/')} />
            ) : (
              <Typography>
                <Link component={RouterLink} to="/login">
                  Log in
                </Link>{' '}
                to add a blog
              </Typography>
            )
          }
        />
        <Route path="/login" element={<LoginForm onLogin={login} />} />
        <Route path="*" element={<Typography>Page not found</Typography>} />
      </Routes>
    )
  }

  return (
    <>
      <NavBar user={user} onLogout={logout} />
      <Container maxWidth="md">
        <Notification notification={notification} />
        <main style={{ padding: '24px 0' }}>{pages()}</main>
      </Container>
    </>
  )
}

export default App
