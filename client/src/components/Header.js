import SearchBar from "./SearchBar";
import CartButton from "./CartButton";
import {Link} from 'react-router-dom';

const Header = () => {
    return (
        <header className="site-header">
            <div className="container">
                <div className="header__inner">
                    <Link to="/">
                        <h1 className="logo">GLORIOSA</h1>
                    </Link>
                    <SearchBar />
                    <div className="header__actions">
                        <Link to="/login" className="header__link">Sign In</Link>
                        <CartButton />
                    </div>
                </div>
            </div> 
        </header>
    );
}

export default Header;