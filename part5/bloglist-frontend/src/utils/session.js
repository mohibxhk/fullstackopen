const KEY = 'bloglistUser'

const load = () => {
  try {
    const user = JSON.parse(window.localStorage.getItem(KEY))
    return user?.token ? user : null
  } catch {
    // the saved text was not valid JSON, so treat it as logged out
    return null
  }
}

const save = (user) => window.localStorage.setItem(KEY, JSON.stringify(user))

const clear = () => window.localStorage.removeItem(KEY)

export default { load, save, clear }
