import { Link, NavLink, Outlet } from "react-router-dom";
import ScrollToTop from "../ScrollToTop/ScrollToTop";
import { socialLinks } from "../../data/socialLinks";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/projects", label: "Projects" },
  { to: "/experience", label: "Experience" },
  { to: "/contact", label: "Contact" },
];

export default function Layout() {
  return (
    <div className="shell">
      {/* HashRouter owns the URL hash for routing, so a plain href="#main-content"
          would be interpreted as a route and show NotFound. Prevent default and
          move focus programmatically instead. */}
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Skip to main content
      </a>
      <ScrollToTop />
      <header className="header">
        <Link to="/" className="brand">
          Rahul Ram
        </Link>
        <nav aria-label="Main">
          {links.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => (isActive ? "active" : undefined)}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      {/* The matched child route (Home, Projects, ...) renders here. */}
      <main id="main-content" tabIndex={-1} className="content">
        <Outlet />
      </main>

      <footer className="footer">
        {/* Computed at render time so the year never goes stale. */}
        © {new Date().getFullYear()} Rahul Ram
        <nav aria-label="Social links" className="footer-social">
          {socialLinks.map(({ label, href }) => (
            <a key={href} href={href} target="_blank" rel="noreferrer">
              {label}
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          ))}
        </nav>
      </footer>
    </div>
  );
}
