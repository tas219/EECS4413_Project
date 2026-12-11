import {Search} from "lucide-react";

const SearchBar = () => {
    return(
        <form className="search-bar" role="searchbox" action="/search" method="get">
            <input
                className="search-bar__input"
                type="search"
                name="keyword"
                placeholder="Search for a product or a brand"
                required
            />

        <button className="search-bar__button icon-btn" type="submit">
        <Search size={18} />
        <span className="visually-hidden">Search</span>
        </button>
        </form>
    );
}

export default SearchBar;