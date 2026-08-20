import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './Cart.css'

function formatPrice(amount) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(amount)
}

function Cart() {
  const { cart, removeFromCart, updateQuantity, totalPrice, clearCart } =
    useCart()

  if (cart.length === 0) {
    return (
      <div className="cart-page">
        <h1>Your Cart</h1>
        <div className="empty-state">
          <p className="empty-title">Your cart is empty</p>
          <p className="empty-desc">Add some products to get started.</p>
          <Link to="/products" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="cart-page">
      <div className="cart-header">
        <h1>Your Cart</h1>
        <button className="btn-clear" type="button" onClick={clearCart}>
          Clear cart
        </button>
      </div>

      <div className="cart-items">
        {cart.map((item) => (
          <div key={item.id} className="cart-item">
            <div className="cart-item-image">
              {item.image ? (
                <img src={item.image} alt={item.name} />
              ) : (
                <div className="image-placeholder">No Image</div>
              )}
            </div>

            <div className="cart-item-info">
              <Link to={`/products/${item.id}`} className="cart-item-name">
                {item.name}
              </Link>
              <p className="cart-item-price">{formatPrice(item.price)}</p>
            </div>

            <div className="cart-item-qty">
              <button
                type="button"
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span>{item.quantity}</span>
              <button
                type="button"
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <div className="cart-item-total">
              {formatPrice(item.price * item.quantity)}
            </div>

            <button
              className="cart-item-remove"
              type="button"
              onClick={() => removeFromCart(item.id)}
              aria-label="Remove item"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <div className="cart-total">
          <span>Total</span>
          <strong>{formatPrice(totalPrice)}</strong>
        </div>
        <Link to="/checkout" className="btn btn-primary checkout-btn">
          Proceed to Checkout
        </Link>
        <Link to="/products" className="continue-link">
          Continue Shopping
        </Link>
      </div>
    </div>
  )
}

export default Cart
