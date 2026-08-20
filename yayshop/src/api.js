const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function getToken() {
  return localStorage.getItem('yayshop-token')
}

async function request(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  const token = getToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  })

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong')
  }

  return data
}

// Products
export function getProducts() {
  return request('/api/products')
}

export function getProductById(id) {
  return request(`/api/products/${id}`)
}

export function createProduct(product) {
  return request('/api/products', {
    method: 'POST',
    body: JSON.stringify(product),
  })
}

export function updateProduct(id, product) {
  return request(`/api/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(product),
  })
}

export function deleteProduct(id) {
  return request(`/api/products/${id}`, {
    method: 'DELETE',
  })
}

// Auth
export function register(name, email, password) {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })
}

export function login(email, password) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function getMe() {
  return request('/api/auth/me')
}

// Orders
export function createOrder(payload) {
  return request('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function getMyOrders() {
  return request('/api/orders/mine')
}

// Payments
export function initPaystack(orderId) {
  return request('/api/payments/paystack/init', {
    method: 'POST',
    body: JSON.stringify({ orderId }),
  })
}

export function verifyPaystack(reference) {
  return request(`/api/payments/paystack/verify?reference=${encodeURIComponent(reference)}`)
}

export function initMonnify(orderId) {
  return request('/api/payments/monnify/init', {
    method: 'POST',
    body: JSON.stringify({ orderId }),
  })
}

export function verifyMonnify(reference) {
  return request(`/api/payments/monnify/verify?reference=${encodeURIComponent(reference)}`)
}

// Admin
export function getAdminStats() {
  return request('/api/admin/stats')
}

export function getAdminOrders(status) {
  const q = status ? `?status=${encodeURIComponent(status)}` : ''
  return request(`/api/admin/orders${q}`)
}

export function updateOrderStatus(orderId, status) {
  return request(`/api/admin/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}
