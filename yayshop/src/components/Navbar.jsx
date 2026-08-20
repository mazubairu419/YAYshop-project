import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

function Navbar() {
  const { totalItems } = useCart()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  function handleLogout() {
    setMenuOpen(false)
    logout()
  }

  return (
    <header className="navbar">
      <div className="navbar-inner container">
        <Link to="/" className="logo">
          YAY<span>shop</span>
        </Link>

        <button
          type="button"
          className={`menu-toggle ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/products">Products</NavLink>
          <NavLink to="/cart" className="cart-link">
            Cart
            {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </NavLink>

          {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}

          {user ? (
            <div className="user-menu">
              <span className="user-name">{user.name}</span>
              <button type="button" className="btn-logout" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <NavLink to="/register" className="btn-register">Sign up</NavLink>
            </>
          )}
        </nav>

        {menuOpen && (
          <div className="nav-overlay" onClick={() => setMenuOpen(false)} aria-hidden="true" />
        )}
      </div>
    </header>
  )
}

export default Navbar
