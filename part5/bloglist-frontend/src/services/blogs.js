import axios from 'axios'

const baseUrl = '/api/blogs'

const authorized = (token) => ({
  headers: { Authorization: `Bearer ${token}` },
})

const getAll = () => axios.get(baseUrl).then((response) => response.data)

const create = (blog, token) =>
  axios.post(baseUrl, blog, authorized(token)).then((response) => response.data)

const setLikes = (id, likes) =>
  axios.put(`${baseUrl}/${id}`, { likes }).then((response) => response.data)

const remove = (id, token) => axios.delete(`${baseUrl}/${id}`, authorized(token))

export default { getAll, create, setLikes, remove }
