import React, { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { NavLink } from "react-router-dom";

const Navbar = ({ sidebarOpen, onToggleSidebar }) => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("/api/categories");

        if (!response.ok) {
          throw new Error("Failed to fetch categories");
        }

        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, []);

  return (
    <nav className="main-nav">
      <ul className="container main-nav__list">
        <li>
          <button
            type="button"
            className="site-menu-toggle"
            aria-label={sidebarOpen ? "Close account menu" : "Open account menu"}
            aria-expanded={sidebarOpen}
            aria-controls={sidebarOpen ? "account-sidebar" : undefined}
            onClick={onToggleSidebar}
          >
            <Menu size={18} aria-hidden="true" />
          </button>
        </li>

        {categories.map((category) => (
          <li key={category._id}>
            <NavLink
              to={`/category/${category._id}`}
              className="main-nav__link"
            >
              {category.name}
            </NavLink>
          </li>
        ))}

        <li>
          <NavLink to="/bestsellers" className="main-nav__link">
            Best Sellers
          </NavLink>
        </li>
      </ul>
    </nav>
  );
};

export default Navbar;