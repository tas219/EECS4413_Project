import heroImage from "../assets/hero_sparkle_icon.svg";
const Hero = () => {
    return(
        <div className="hero">
            <div className="container">
                <div className="hero__content">
                     <img src={heroImage} alt="" className="hero__sparkle hero__sparkle--left" />
                    <h1 className="hero__title">Beauty, delivered to your door.</h1>
                    <img src={heroImage} alt="" className="hero__sparkle hero__sparkle--right" />
                </div>
            </div>
        </div>
    );
}

export default Hero;