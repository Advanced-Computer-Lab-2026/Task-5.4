import axios from 'axios'

export const api = axios.create({
  baseURL: 'http://localhost:4000/api',
  withCredentials: true
})

// Share simultaneous token requests, but never cache a token across logins.
let pendingToken
api.interceptors.request.use(async config => {
  if (['get', 'head', 'options'].includes(config.method)) return config
  if (config.method === 'post' && ['/auth/login', '/auth/register'].includes(config.url)) return config

  pendingToken ??= api.get('/csrf-token').finally(() => { pendingToken = null })
  const { data } = await pendingToken
  config.headers['x-csrf-token'] = data.csrfToken
  return config
})
