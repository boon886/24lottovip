import Axios from 'axios'

export const axios = Axios.create({
  // baseURL: import.meta.env.VITE_APP_API_BASE,
  withCredentials: true,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
  },
})
