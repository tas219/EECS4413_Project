import NewsletterToggle from './NewsletterToggle';
import star from '../assets/hero_sparkle_icon.svg';
const Footer = () => {
  return (
    <footer>
      <div className="body">
        <div className="footer__content">
           <div className="container footer__stack">
            <img
              className="footer__sparkle footer__sparkle--left"
              src={star}
              alt=""
              aria-hidden="true"
            />
            <img
              className="footer__sparkle footer__sparkle--right"
              src={star}
              alt=""
              aria-hidden="true"
            />
            <NewsletterToggle />
            <p className="footer__copyright">© 2026 GLORIOSA</p>
           
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;