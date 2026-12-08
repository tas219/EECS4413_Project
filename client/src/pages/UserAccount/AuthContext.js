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

    // Start an authenticated session.
    const startSession = useCallback(({ token, user }) => {
        if (!token || !user) {
            throw new Error("Invalid authentication response.");
        }

        localStorage.setItem(TOKEN_KEY, token);

        setUser(user);
        setLoading(false);
    }, []);

    // End the authenticated session.
    const logout = useCallback(() => {
        localStorage.removeItem(TOKEN_KEY);

        // Remove private order confirmation information.
        sessionStorage.removeItem("gloriosa.latestOrder");

        setUser(null);
        setLoading(false);

        // Do not clear the shopping cart.
    }, []);

    // Restore the authenticated session after refreshing.
    useEffect(() => {
        const token = localStorage.getItem(TOKEN_KEY);

        if (!token) {
            setLoading(false);
            return;
        }

        let active = true;

        async function restoreSession() {
            try {
                const response = await axios.get(
                    "/api/auth/me",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (
                    active &&
                    localStorage.getItem(TOKEN_KEY) === token
                ) {
                    setUser(
                        response.data.user ?? response.data
                    );
                }

            } catch (err) {
                if (
                    active &&
                    localStorage.getItem(TOKEN_KEY) === token
                ) {
                    logout();
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        restoreSession();

        return () => {
            active = false;
        };

    }, [logout]);

    // Authenticate a customer or administrator.
    const passwordLogin = useCallback(
        async (email, password) => {
            const response = await axios.post(
                "/api/auth/login",
                {
                    email: email.trim().toLowerCase(),
                    password
                }
            );

            startSession(response.data);

            return response.data.user;
        },
        [startSession]
    );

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