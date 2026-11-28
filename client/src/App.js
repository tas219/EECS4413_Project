import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';

// pages and components
import Home from './pages/Home';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

function App() {
  return (
    <div className="App">
      <Router>
        <Navbar />
        <div className="pages">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<h1>Products Page</h1>} />
            <Route path="/brands" element={<h1>Brands Page</h1>} />
            <Route path="/categories" element={<h1>Categories Page</h1>} />
          </Routes>
        </div>
      </Router>
      <Footer />
    </div>
  );
}

export default App;
