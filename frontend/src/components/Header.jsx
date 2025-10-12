import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Menu, User, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext"; // <-- import ThemeContext
import "./Header.css";
import { MdDarkMode, MdLightMode } from "react-icons/md";
import { useEffect } from "react";

const Header = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const { theme, toggleTheme } = useTheme(); // Use global theme context

  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
    setShowUserMenu(false);
  };

  // Theme is now managed by global ThemeContext
  

  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-button">
          <Menu size={24} />
        </button>
        <Link to="/" className="logo">
          <div className="logo-container">
            <svg className="logo-icon" viewBox="0 0 24 24" fill="#ff0000">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
            <span className="logo-text">YouTube Clone</span>
          </div>
        </Link>
      </div>

      <div className="header-center">
        <form onSubmit={handleSearch} className="search-form">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-button">
              <Search size={20} />
            </button>
          </div>
        </form>
      </div>

      <div className="header-right">
        {/* Theme Toggle */}
        <button
          className="header-theme-btn glow-btn"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {/* {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />} */}
          {theme === "light" ? (
            <MdDarkMode color="lightblue" />
          ) : (
            <MdLightMode color="yellow" />
          )}
        </button>

        {isAuthenticated && (
          <Link to="/profile" className="header-profile-btn glow-btn">
            <User size={20} />
            Profile
          </Link>
        )}

        {!isAuthenticated && (
          <Link to="/login" className="header-auth-btn glow-btn">
            Sign In
          </Link>
        )}

        {isAuthenticated && (
          <div className="user-menu">
            <button
              className="user-button"
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <img
                src={
                  user?.avatar ||
                  "https://ui-avatars.com/api/?name=User&background=4285f4&color=ffffff&size=32"
                }
                alt={user?.username}
                className="user-avatar"
              />
              <span className="user-name">{user?.username}</span>
            </button>

            {showUserMenu && (
              <div className="user-dropdown">
                <Link to="/my-channels" className="dropdown-item">
                  My Channels
                </Link>
                <Link to="/profile" className="dropdown-item">
                  Profile
                </Link>
                <button onClick={handleLogout} className="dropdown-item logout">
                  <LogOut size={16} /> Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
