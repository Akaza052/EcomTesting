import { Link, Outlet } from "react-router-dom";
import "./App.css";

export function StorefrontLayout() {
  return (
    <div className="storefront">
      <header className="site-header">
        <Link className="site-brand" to="/">
          <span className="site-brand__mark" aria-hidden="true">
            E
          </span>
          <span>Everyday</span>
        </Link>
        <nav aria-label="Main navigation">
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/cart">Cart</Link>
          <Link className="site-auth-link" to="/login">
            Login
          </Link>
          <Link className="site-auth-link site-auth-link--primary" to="/register">
            Register
          </Link>
          <Link to="/admin/login">Admin</Link>
        </nav>
        <span className="site-header__tagline">
          Thoughtful finds, every day.
        </span>
      </header>
      <div className="storefront__content">
        <Outlet />
      </div>
    </div>
  );
}

