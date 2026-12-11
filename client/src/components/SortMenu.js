
const SortMenu = ({ sortOption, setSortOption }) => {
    const handleSortChange = (event) => {
        setSortOption(event.target.value);
    };
    return (
        <div className="sort-menu">
            <label htmlFor="sort-select">Sort by:</label>
            <select className="sort-select" id="sort-select" value={sortOption} onChange={handleSortChange}>
                <option value="default">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
                <option value="name-desc">Name: Z to A</option>
            </select>
        </div>
    );
}

export default SortMenu;