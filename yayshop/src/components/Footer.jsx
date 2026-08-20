import { Link } from 'react-router-dom'
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner container">
        <div className="footer-brand">
          <Link to="/" className="logo">
            YAY<span>shop</span>
          </Link>
          <p>Your one-stop shop for quality products.</p>
        </div>

        <div className="footer-links">
          <div>
            <h4>Shop</h4>
            <Link to="/products">All Products</Link>
            <Link to="/cart">Cart</Link>
          </div>
          <div>
            <h4>Support</h4>
            <a href="#">Contact</a>
            <a href="#">FAQs</a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <p>&copy; {new Date().getFullYear()} YAYshop. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
