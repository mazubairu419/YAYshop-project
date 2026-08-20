import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getProductById } from '../api'
import { useCart } from '../context/CartContext'
import './ProductDetail.css'

function formatPrice(amount) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(amount)
}

function ProductDetail() {
  const { id } = useParams()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    getProductById(id)
      .then((res) => {
        setProduct(res.data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [id])

  function handleAddToCart() {
    addToCart(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  if (loading) {
    return (
      <div className="product-detail">
        <Link to="/products" className="back-link">
          ← Back to products
        </Link>
        <p className="status-message">Loading product...</p>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="product-detail">
        <Link to="/products" className="back-link">
          ← Back to products
        </Link>
        <p className="status-message error">
          {error || 'Product not found'}
        </p>
      </div>
    )
  }

  return (
    <div className="product-detail">
      <Link to="/products" className="back-link">
        ← Back to products
      </Link>

      <div className="detail-grid">
        <div className="detail-image">
          {product.image ? (
            <img src={product.image} alt={product.name} />
          ) : (
            <div className="image-placeholder">No Image</div>
          )}
        </div>

        <div className="detail-info">
          <h1>{product.name}</h1>
          <p className="price">{formatPrice(product.price)}</p>
          {product.category && (
            <p className="category">{product.category}</p>
          )}
          <p className="description">{product.description}</p>
          {product.stock !== undefined && (
            <p className="stock">
              {product.stock > 0
                ? `${product.stock} in stock`
                : 'Out of stock'}
            </p>
          )}

          <button
            className="btn btn-primary"
            type="button"
            disabled={product.stock === 0}
            onClick={handleAddToCart}
          >
            {added ? 'Added!' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail
