import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { verifyPaystack, verifyMonnify } from '../api'
import './CheckoutSuccess.css'

function formatPrice(amount) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(amount)
}

function CheckoutSuccess() {
  const [params] = useSearchParams()
  const ref = params.get('ref') || params.get('reference') || params.get('trxref')
  const method = params.get('method') || 'paystack'

  const [status, setStatus] = useState('verifying')
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!ref) {
      setStatus('failed')
      setError('No payment reference found.')
      return
    }

    const verify = method === 'monnify' ? verifyMonnify : verifyPaystack

    verify(ref)
      .then((res) => {
        setOrder(res.data)
        setStatus('success')
      })
      .catch((err) => {
        setError(err.message)
        setStatus('failed')
      })
  }, [ref, method])

  if (status === 'verifying') {
    return (
      <div className="success-page">
        <div className="success-card">
          <p className="status-message">Verifying your payment...</p>
        </div>
      </div>
    )
  }

  if (status === 'failed') {
    return (
      <div className="success-page">
        <div className="success-card failed">
          <h1>Payment failed</h1>
          <p>{error || 'We could not verify your payment.'}</p>
          <Link to="/cart" className="btn btn-primary">
            Back to cart
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="success-page">
      <div className="success-card">
        <div className="success-icon">✓</div>
        <h1>Payment successful!</h1>
        <p>Thank you for your order.</p>

        {order && (
          <div className="order-details">
            <p>
              <strong>Order #{order.id}</strong>
            </p>
            <p>Total: {formatPrice(order.totalAmount)}</p>
            <p>Status: {order.status}</p>
          </div>
        )}

        <Link to="/products" className="btn btn-primary">
          Continue Shopping
        </Link>
      </div>
    </div>
  )
}

export default CheckoutSuccess
