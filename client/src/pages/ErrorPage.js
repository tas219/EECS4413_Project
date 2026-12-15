import { Link } from "react-router-dom";
const ErrorPage = () => {
    return(
        <div className="container">
            <div className="error_msg">
                {/* <h1>oops!</h1> */}
                <h1 className="error_code">404</h1>
                <h1 className="hero__title" >Sorry we could't find that page.</h1>
                <Link to="/">
                    <h1 className="logo">Go Home</h1>
                </Link>
            </div>
        </div>
    );
}

export default ErrorPage;