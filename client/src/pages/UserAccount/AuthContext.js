import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState
} from "react";
import axios from "axios";

const AuthContext = createContext();
const TOKEN_KEY = "gloriosaToken";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    const [loading, setLoading] = useState(
        () => Boolean(localStorage.getItem(TOKEN_KEY))
    );

    const startSession = ({ token, user }) => {
        localStorage.setItem(TOKEN_KEY, token);
        setUser(user);
    };

    const logout = useCallback(() => {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
    }, []);

    useEffect(() => {
        const token = localStorage.getItem(TOKEN_KEY);

        if (!token) return;

        axios.get("/api/auth/me", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then((res) => setUser(res.data))
            .catch(logout)
            .finally(() => setLoading(false));

    }, [logout]);

    const passwordLogin = async (email, password) => {
        const res = await axios.post("/api/auth/login", {
            email,
            password
        });

        startSession(res.data);

        return res.data.user;
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                loading,
                passwordLogin,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

export default AuthContext;