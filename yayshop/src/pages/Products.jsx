import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getProducts } from '../api'
import './Products.css'

function formatPrice(amount) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
  }).format(amount)
}

function ProductSkeleton() {
  return (
    <div className="product-card skeleton-card">
      <div className="skeleton skeleton-image" />
      <div className="product-info">
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-price" />
      </div>
    </div>
  )
}

function Products() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getProducts()
      .then((res) => {
        setProducts(res.data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="products-page">
        <h1>All Products</h1>
        <p className="subtitle">Browse our collection</p>
        <div className="products-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <ProductSkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="products-page">
        <h1>All Products</h1>
        <div className="empty-state">
          <p className="empty-title">Couldn&apos;t load products</p>
          <p className="empty-desc">{error}</p>
          <p className="empty-hint">Make sure the backend is running on port 5000.</p>
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="products-page">
      <h1>All Products</h1>
      <p className="subtitle">Browse our collection</p>

      {products.length === 0 ? (
        <div className="empty-state">
          <p className="empty-title">No products yet</p>
          <p className="empty-desc">Check back soon for new items.</p>
        </div>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <Link to={`/products/${product.id}`} key={product.id} className="product-card">
              <div className="product-image">
                {product.image ? (
                  <img src={product.image} alt={product.name} />
                ) : (
                  <div className="image-placeholder">No Image</div>
                )}
              </div>
              <div className="product-info">
                <h3>{product.name}</h3>
                <p className="price">{formatPrice(product.price)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default Products
