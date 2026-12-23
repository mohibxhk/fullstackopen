import { AppBar, Button, Toolbar, Typography } from '@mui/material'
import { NavLink } from 'react-router'

const NavButton = ({ to, children }) => (
  <Button
    color="inherit"
    component={NavLink}
    to={to}
    end
    sx={{ '&.active': { textDecoration: 'underline', textUnderlineOffset: 6 } }}
  >
    {children}
  </Button>
)

const NavBar = ({ user, onLogout }) => (
  <AppBar position="static">
    <Toolbar component="nav" sx={{ flexWrap: 'wrap', gap: 1 }}>
      <NavButton to="/">blogs</NavButton>
      {user && <NavButton to="/create">new blog</NavButton>}

      <Typography sx={{ marginLeft: 'auto' }}>
        {user && `${user.name || user.username} logged in`}
      </Typography>
      {user ? (
        <Button color="inherit" onClick={onLogout}>
          logout
        </Button>
      ) : (
        <NavButton to="/login">login</NavButton>
      )}
    </Toolbar>
  </AppBar>
)

export default NavBar
