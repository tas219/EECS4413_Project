
import SearchBar from "./SearchBar";
import CartButton from "./CartButton";
import { Link } from "react-router-dom";
import { CircleUserRound } from "lucide-react";
import { useAuth } from "../pages/UserAccount/AuthContext";

const Header = () => {
    const { user, loading } = useAuth();

    return (
        <header className="site-header">
            <div className="container">
                <div className="header__inner">
                    <Link to="/">
                        <h1 className="logo">GLORIOSA</h1>
                    </Link>

                    <SearchBar />

                    <div className="header__actions">
                        {!loading && (
                            user ? (
                                <Link
                                    to={user.role === "admin" ? "/admin" : "/account"}
                                    className="header__link"
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "8px"
                                    }}
                                >
                                    <CircleUserRound size={24} />
                                    {user.firstName}
                                </Link>
                            ) : (
                                <Link
                                    to="/login"
                                    className="header__link"
                                >
                                    Sign In
                                </Link>
                            )
                        )}

                        <CartButton />
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
