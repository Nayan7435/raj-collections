import { createContext, useContext, useEffect, useState } from 'react'
import { getMe, loginUser, registerUser } from '../api'

const AuthContext = createContext(null)

const readToken = () => {
  try {
    return localStorage.getItem('token')
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readToken)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(readToken()))

  const clearSession = () => {
    try {
      localStorage.removeItem('token')
    } catch {
      /* ignore */
    }
    setToken(null)
    setUser(null)
  }

  const saveSession = (data) => {
    try {
      localStorage.setItem('token', data.token)
    } catch {
      /* ignore */
    }
    setToken(data.token)
    setUser(data.user)
  }

  // Page khulte hi: agar token saved hai to server se puchho ki wo kaun hai
  useEffect(() => {
    if (!token) return
    getMe(token)
      .then((data) => setUser(data.user))
      .catch((err) => {
        if (err.status === 401) clearSession()
      })
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const login = async (email, password) => {
    saveSession(await loginUser({ email, password }))
  }

  const register = async (name, email, password) => {
    saveSession(await registerUser({ name, email, password }))
  }

  const logout = () => clearSession()

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}