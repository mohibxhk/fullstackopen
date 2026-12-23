import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router'

import App from './App'

const theme = createTheme({
  palette: {
    primary: { main: '#1f4d4a' },
    background: { default: '#f6f7f5' },
  },
  typography: { button: { textTransform: 'none' } },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </ThemeProvider>,
)
