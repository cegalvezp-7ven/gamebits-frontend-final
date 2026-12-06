import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/organisms/Navbar';
import Footer from './components/organisms/Footer';

import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Promociones from './pages/Promociones';
import Nosotros from './pages/Nosotros';
import Contacto from './pages/Contacto';
import Carrito from './pages/Carrito';
import Login from './pages/Login';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';

function App() {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('gamebites_user');
    return guardado ? JSON.parse(guardado) : null;
  });

  useEffect(() => {
    const sincronizarUsuario = () => {
      const guardado = localStorage.getItem('gamebites_user');
      setUsuario(guardado ? JSON.parse(guardado) : null);
    };

    window.addEventListener('userUpdated', sincronizarUsuario);
    return () => window.removeEventListener('userUpdated', sincronizarUsuario);
  }, []);

  const esAdmin =
    usuario?.role?.toUpperCase().includes('ADMIN') ||
    usuario?.rol?.toUpperCase().includes('ADMIN');

  return (
    <div className={`app-container ${esAdmin ? 'admin-theme' : ''}`}>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/promociones" element={<Promociones />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;