import { Link } from 'react-router-dom'
import './Home.css'

function Home() {
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1>Welcome to YAYshop</h1>
          <p>Discover quality products at great prices. Shop with ease and confidence.</p>
          <Link to="/products" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      </section>

      <section className="features">
        <div className="feature">
          <h3>Fast Delivery</h3>
          <p>Get your orders delivered quickly and reliably.</p>
        </div>
        <div className="feature">
          <h3>Secure Payments</h3>
          <p>Pay safely with Paystack and Monnify.</p>
        </div>
        <div className="feature">
          <h3>Quality Products</h3>
          <p>Carefully selected items you'll love.</p>
        </div>
      </section>
    </div>
  )
}

export default Home
