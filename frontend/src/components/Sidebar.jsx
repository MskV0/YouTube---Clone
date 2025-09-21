import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  TrendingUp, 
  Music, 
  Gamepad2, 
  Trophy, 
  GraduationCap, 
  Laptop, 
  Film,
  Newspaper,
  Smile,
  Heart,
  MapPin,
  Utensils,
  Microscope
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  const [activeFilter, setActiveFilter] = useState('All');
  const location = useLocation();

  const categories = [
    { id: 'All', name: 'All', icon: Home },
    { id: 'Trending', name: 'Trending', icon: TrendingUp },
    { id: 'Gaming', name: 'Gaming', icon: Gamepad2 },
    { id: 'Music', name: 'Music', icon: Music },
    { id: 'Education', name: 'Education', icon: GraduationCap },
    { id: 'Technology', name: 'Technology', icon: Laptop },
    { id: 'Entertainment', name: 'Entertainment', icon: Film },
    { id: 'Sports', name: 'Sports', icon: Trophy },
    { id: 'News', name: 'News', icon: Newspaper },
    { id: 'Comedy', name: 'Comedy', icon: Smile },
    { id: 'Lifestyle', name: 'Lifestyle', icon: Heart },
    { id: 'Travel', name: 'Travel', icon: MapPin },
    { id: 'Food', name: 'Food', icon: Utensils },
    { id: 'Science', name: 'Science', icon: Microscope },
  ];

  const handleCategoryClick = (categoryId) => {
    setActiveFilter(categoryId);
    // Navigate to home with category filter
    const url = categoryId === 'All' ? '/' : `/?category=${categoryId}`;
    window.location.href = url;
  };

  // Don't show sidebar on login/register pages
  if (location.pathname === '/login' || location.pathname === '/register') {
    return null;
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-content">
        <nav className="sidebar-nav">
          {categories.map((category) => {
            const IconComponent = category.icon;
            return (
              <button
                key={category.id}
                className={`sidebar-item ${activeFilter === category.id ? 'active' : ''}`}
                onClick={() => handleCategoryClick(category.id)}
              >
                <IconComponent size={20} />
                <span className="sidebar-item-text">{category.name}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
