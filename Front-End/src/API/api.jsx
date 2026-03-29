import axios from "axios"
const BASE = "http://localhost:5000/api"
// const BASE = "https://carlie-presupplementary-collegiately.ngrok-free.dev/api"

const api = axios.create({
    baseURL: BASE,
    headers: {
        "ngrok-skip-browser-warning": "true"
    }
})

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token")
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
})

export default api