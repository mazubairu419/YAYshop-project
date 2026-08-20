import { useState, useEffect } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getAdminStats, getAdminOrders, updateOrderStatus } from '../api'
import './AdminDashboard.css'

function formatPrice(amount) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(amount)
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function AdminDashboard() {
  const { user, loading: authLoading } = useAuth()
  const [stats, setStats] = useState(null)
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadData(statusFilter = filter) {
    try {
      setError('')
      const [statsRes, ordersRes] = await Promise.all([
        getAdminStats(),
        getAdminOrders(statusFilter || undefined),
      ])
      setStats(statsRes.data)
      setOrders(ordersRes.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.role === 'admin') {
      loadData()
    }
  }, [user])

  async function handleFilter(status) {
    setFilter(status)
    setLoading(true)
    await loadData(status)
  }

  async function handleStatusChange(orderId, status) {
    try {
      await updateOrderStatus(orderId, status)
      await loadData(filter)
    } catch (err) {
      setError(err.message)
    }
  }

  if (authLoading) {
    return <p className="status-message">Loading...</p>
  }

  if (!user || user.role !== 'admin') {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <div className="dashboard-nav">
          <Link to="/admin/products" className="btn btn-outline">
            Manage Products
          </Link>
        </div>
      </div>

      {error && <p className="dashboard-error">{error}</p>}

      {loading && !stats ? (
        <p className="status-message">Loading dashboard...</p>
      ) : (
        <>
          {stats && (
            <div className="stats-grid">
              <div className="stat-card">
                <span className="stat-label">Total Revenue</span>
                <span className="stat-value">{formatPrice(stats.totalRevenue)}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Paid Orders</span>
                <span className="stat-value">{stats.paidOrders}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Pending Orders</span>
                <span className="stat-value">{stats.pendingOrders}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Total Orders</span>
                <span className="stat-value">{stats.totalOrders}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Products</span>
                <span className="stat-value">{stats.productCount}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Users</span>
                <span className="stat-value">{stats.userCount}</span>
              </div>
            </div>
          )}

          <div className="orders-section">
            <div className="orders-header">
              <h2>Orders</h2>
              <div className="filter-buttons">
                <button
                  type="button"
                  className={!filter ? 'active' : ''}
                  onClick={() => handleFilter('')}
                >
                  All
                </button>
                <button
                  type="button"
                  className={filter === 'paid' ? 'active' : ''}
                  onClick={() => handleFilter('paid')}
                >
                  Paid
                </button>
                <button
                  type="button"
                  className={filter === 'pending' ? 'active' : ''}
                  onClick={() => handleFilter('pending')}
                >
                  Pending
                </button>
                <button
                  type="button"
                  className={filter === 'shipped' ? 'active' : ''}
                  onClick={() => handleFilter('shipped')}
                >
                  Shipped
                </button>
              </div>
            </div>

            {orders.length === 0 ? (
              <p className="status-message">No orders found.</p>
            ) : (
              <div className="orders-table-wrap">
                <table className="orders-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Customer</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Payment</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td>#{order.id}</td>
                        <td>
                          <div className="customer-cell">
                            <span>{order.customerName}</span>
                            <small>{order.customerEmail}</small>
                          </div>
                        </td>
                        <td>
                          {order.items.map((i) => (
                            <div key={i.id} className="item-line">
                              {i.name} × {i.quantity}
                            </div>
                          ))}
                        </td>
                        <td>{formatPrice(order.totalAmount)}</td>
                        <td className="capitalize">{order.paymentMethod}</td>
                        <td>
                          <span className={`badge badge-${order.status}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="date-cell">{formatDate(order.createdAt)}</td>
                        <td>
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleStatusChange(order.id, e.target.value)
                            }
                            className="status-select"
                          >
                            <option value="pending">pending</option>
                            <option value="paid">paid</option>
                            <option value="shipped">shipped</option>
                            <option value="delivered">delivered</option>
                            <option value="failed">failed</option>
                            <option value="cancelled">cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default AdminDashboard
