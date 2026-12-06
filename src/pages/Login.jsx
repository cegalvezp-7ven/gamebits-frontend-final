import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUsuario, registrarUsuario } from '../services/api';
import {
  validarEmail,
  validarNombreUsuario,
  validarPassword,
} from '../utils/validators';
import '../styles/pages/Login.css';

function Login() {
  const navigate = useNavigate();
  const [esRegistro, setEsRegistro] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const errorEmail = validarEmail(email);
    if (errorEmail) {
      setErrorMsg(errorEmail);
      return;
    }

    const errorPass = validarPassword(password);
    if (errorPass) {
      setErrorMsg(errorPass);
      return;
    }

    if (esRegistro) {
      const errorNombre = validarNombreUsuario(nombre);
      if (errorNombre) {
        setErrorMsg(errorNombre);
        return;
      }
    }

    setCargando(true);

    try {
      if (esRegistro) {
        const nuevoUsuario = await registrarUsuario({
          name: nombre.trim(),
          email: email.trim().toLowerCase(),
          password,
        });

        localStorage.setItem('gamebites_user', JSON.stringify(nuevoUsuario));
        window.dispatchEvent(new Event('userUpdated'));

        alert(`¡Cuenta creada con éxito! Bienvenido, ${nuevoUsuario.name}.`);
        navigate('/carrito');
      } else {
        const usuarioValido = await loginUsuario({
          email: email.trim().toLowerCase(),
          password,
        });

        localStorage.setItem('gamebites_user', JSON.stringify(usuarioValido));
        window.dispatchEvent(new Event('userUpdated'));

        alert(`¡Bienvenido de nuevo, ${usuarioValido.name}!`);
        navigate(usuarioValido.role === 'admin' ? '/admin?tab=ventas' : '/carrito');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Credenciales incorrectas o error de conexión con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="login-tabs">
          <button
            type="button"
            className={`tab-btn ${!esRegistro ? 'active' : ''}`}
            onClick={() => { setEsRegistro(false); setErrorMsg(''); }}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            className={`tab-btn ${esRegistro ? 'active' : ''}`}
            onClick={() => { setEsRegistro(true); setErrorMsg(''); }}
          >
            Crear Cuenta
          </button>
        </div>

        <h2>{esRegistro ? 'Regístrate como Cliente' : 'Acceso Gamer'}</h2>
        <p className="login-subtitle">
          {esRegistro
            ? 'Crea tu cuenta para realizar pedidos y guardar tus compras.'
            : 'Ingresa con tus credenciales para continuar.'}
        </p>

        {errorMsg && <div className="login-error">{errorMsg}</div>}

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          {esRegistro && (
            <div className="form-group">
              <label htmlFor="user-name">Nombre de usuario:</label>
              <input
                type="text"
                id="user-name"
                required
                maxLength={25}
                placeholder="Ej: ProGamer99"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="user-email">Correo Electrónico:</label>
            <input
              type="email"
              id="user-email"
              required
              placeholder="cliente@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="user-password">Contraseña (mínimo 6 caracteres):</label>
            <input
              type="password"
              id="user-password"
              required
              minLength={6}
              maxLength={50}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="login-submit-btn" disabled={cargando}>
            {cargando ? 'Conectando...' : esRegistro ? 'Crear mi Cuenta' : 'Entrar'}
          </button>
        </form>

        <div className="login-footer">
          <Link to="/products">← Volver al catálogo</Link>
        </div>
      </div>
    </main>
  );
}

export default Login;