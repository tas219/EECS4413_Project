
import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";

const Navbar = () => {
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
        {categories.map((category) => (
          <li key={category.id}>
            <NavLink
              to={`/category/${category.id}`}
              className="main-nav__link"
            >
              {category.name}
            </NavLink>
          </li>
        ))}

        {/* Best Sellers is not a category */}
        <li>
          <NavLink
            to="/best-sellers"
            className="main-nav__link main-nav__link--accent"
          >
            Best Sellers
          </NavLink>
        </li>
      </ul>
    </nav>
  );
};

export default Navbar;