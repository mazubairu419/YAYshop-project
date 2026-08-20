import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { createOrder, initPaystack, initMonnify } from '../api'
import './Checkout.css'

function formatPrice(amount) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(amount)
}

function Checkout() {
  const { cart, totalPrice, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState('')
  const [method, setMethod] = useState('paystack')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (cart.length === 0) {
    return (
      <div className="checkout-page">
        <h1>Checkout</h1>
        <p className="empty-message">Your cart is empty.</p>
        <Link to="/products" className="btn btn-primary">
          Continue Shopping
        </Link>
      </div>
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // 1. Create order
      const orderRes = await createOrder({
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        customerName: name.trim(),
        customerEmail: email.trim(),
        customerPhone: phone.trim() || undefined,
        paymentMethod: method,
      })

      const order = orderRes.data

      // 2. Initialize payment
      if (method === 'paystack') {
        const payRes = await initPaystack(order.id)
        // Clear cart before redirect
        clearCart()
        window.location.href = payRes.data.authorizationUrl
      } else {
        const payRes = await initMonnify(order.id)
        clearCart()
        window.location.href = payRes.data.checkoutUrl
      }
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="checkout-page">
      <h1>Checkout</h1>

      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h2>Customer details</h2>

          {error && <p className="checkout-error">{error}</p>}

          <div className="form-group">
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone (optional)</label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08012345678"
            />
          </div>

          <h2>Payment method</h2>
          <div className="payment-methods">
            <label className={`method-option ${method === 'paystack' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="method"
                value="paystack"
                checked={method === 'paystack'}
                onChange={() => setMethod('paystack')}
              />
              <span>Paystack</span>
            </label>
            <label className={`method-option ${method === 'monnify' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="method"
                value="monnify"
                checked={method === 'monnify'}
                onChange={() => setMethod('monnify')}
              />
              <span>Monnify</span>
            </label>
          </div>

          <button
            className="btn btn-primary checkout-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Processing...' : `Pay ${formatPrice(totalPrice)}`}
          </button>
        </form>

        <div className="checkout-summary">
          <h2>Order summary</h2>
          <ul className="summary-items">
            {cart.map((item) => (
              <li key={item.id}>
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="summary-total">
            <span>Total</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>
          <Link to="/cart" className="back-to-cart">
            ← Back to cart
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Checkout
