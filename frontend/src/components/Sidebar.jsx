import React, { useState, useEffect } from 'react';
import { useLocation, NavLink } from 'react-router-dom';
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
    // NavLink will handle navigation; this keeps active state in sync
  };

  // Sync activeFilter with query param
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get('category') || 'All';
    setActiveFilter(cat);
  }, [location.search]);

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
              <NavLink
                key={category.id}
                to={category.id === 'All' ? '/' : `/?category=${category.id}`}
                className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
                onClick={() => handleCategoryClick(category.id)}
              >
                <IconComponent size={20} />
                <span className="sidebar-item-text">{category.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
