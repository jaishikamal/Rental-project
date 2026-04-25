import apiClient from '@/config/axios'

/**
 * Login with email + password.
 * Returns { success, data: { user, token, roles, permissions } }
 */
export async function login(data) {
  const res = await apiClient.post('/auth/login', data)
  return res.data
}

/**
 * Register a new user.
 */
export async function register(data) {
  const res = await apiClient.post('/auth/register', data)
  return res.data
}

/**
 * Logout the current user (invalidates token on server).
 */
export async function logout() {
  const res = await apiClient.post('/auth/logout')
  return res.data
}

/**
 * Fetch the current user's profile.
 * Returns { success, data: { user, roles, permissions } }
 */
export async function getProfile() {
  const res = await apiClient.get('/auth/profile')
  return res.data
}

/**
 * Update the current user's profile.
 * Accepts FormData (multipart/form-data) for avatar uploads.
 */
export async function updateProfile(formData) {
  const res = await apiClient.put('/auth/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

/**
 * Change the current user's password.
 * @param {{ current_password, password, password_confirmation }} data
 */
export async function changePassword(data) {
  const res = await apiClient.post('/auth/change-password', data)
  return res.data
}

/**
 * Refresh the current Bearer token.
 */
export async function refreshToken() {
  const res = await apiClient.post('/auth/refresh-token')
  return res.data
}
