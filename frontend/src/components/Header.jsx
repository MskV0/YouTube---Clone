import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Menu, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Header.css';

const Header = () => {
  const [searchQuery, setSearchQuery] = useState('');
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
    navigate('/');
    setShowUserMenu(false);
  };

  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-button">
          <Menu size={24} />
        </button>
        <Link to="/" className="logo">
          <span className="logo-text">YouTube Clone</span>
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
        {isAuthenticated ? (
          <div className="user-menu">
            <button
              className="user-button"
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <img
                src={user?.avatar || 'https://ui-avatars.com/api/?name=User&background=4285f4&color=ffffff&size=32'}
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
                <button onClick={handleLogout} className="dropdown-item logout">
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link to="/login" className="sign-in-button">
            <User size={20} />
            Sign In
          </Link>
        )}
      </div>
    </header>
  );
};

export default Header;
