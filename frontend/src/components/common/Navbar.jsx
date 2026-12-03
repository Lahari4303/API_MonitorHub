import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  Activity,
  Bell,
  CircleUserRound,
  Sun,
  Moon,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";

const navItems = [
  { name: "Dashboard", path: "/" },
  { name: "Monitors", path: "/endpoints" },
  { name: "Incidents", path: "/incidents" },
  { name: "Analytics", path: "/analytics" },
];

function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-primary/10 text-primary"
        : "text-text-secondary hover:bg-elevated-bg hover:text-text-primary"
    }`;

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-navbar-bg">
      <div className="mx-auto flex h-[64px] w-full min-w-0 max-w-[1600px] items-center gap-1 px-2 sm:h-[68px] sm:justify-between sm:gap-2 sm:px-4 lg:px-5">
        {/* Brand */}
        <Link to="/" className="flex min-w-0 flex-1 items-center gap-1.5 sm:flex-none sm:gap-2" >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary sm:h-9 sm:w-9">
            <Activity size={20} className="text-white" />
          </div>
          <span className="min-w-0 truncate text-xs font-bold tracking-tight text-text-primary sm:text-lg">
            API_MonitorHub
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-2 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={navLinkClass}
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
       <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:ml-0 sm:gap-2">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title="Toggle theme"
            className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-elevated-bg hover:text-text-primary"
          >
            {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          {/* Incidents - hidden on small mobile */}
          <Link
            to="/incidents"
            aria-label="View incidents"
            title="View incidents"
            className="hidden rounded-lg p-2 text-text-secondary transition-colors hover:bg-elevated-bg hover:text-text-primary sm:inline-flex"
          >
            <Bell size={19} />
          </Link>

          {/* Profile */}
          <Link
            to="/settings"
            aria-label="Profile and settings"
            title="Profile and settings"
            className="rounded-lg p-2 text-text-secondary transition-colors hover:bg-elevated-bg hover:text-text-primary"
          >
            <CircleUserRound size={20} />
          </Link>

          {/* Logout - hidden on mobile */}
          <button
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            className="hidden rounded-lg p-2 text-text-secondary transition-colors hover:bg-elevated-bg hover:text-danger sm:inline-flex"
          >
            <LogOut size={19} />
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            className="rounded-lg p-2 text-text-primary hover:bg-elevated-bg md:hidden"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <nav className="border-t border-border bg-navbar-bg px-4 py-3 md:hidden">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={() => setMenuOpen(false)}
                className={navLinkClass}
              >
                {item.name}
              </NavLink>
            ))}

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-danger hover:bg-elevated-bg"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}

export default Navbar;
