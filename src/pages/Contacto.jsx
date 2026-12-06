import { useState } from 'react';
import { enviarMensajeContacto } from '../services/api';
import { validarEmail, validarNombreContacto } from '../utils/validators';
import '../styles/pages/Contacto.css';

function Contacto() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviado(false);
    setErrorMsg('');

    const errorNombre = validarNombreContacto(nombre);
    if (errorNombre) {
      setErrorMsg(errorNombre);
      return;
    }

    const errorEmail = validarEmail(correo);
    if (errorEmail) {
      setErrorMsg(errorEmail);
      return;
    }

    const mensajeLimpio = mensaje.trim();
    if (mensajeLimpio.length < 10 || mensajeLimpio.length > 500) {
      setErrorMsg('El mensaje debe tener entre 10 y 500 caracteres.');
      return;
    }

    setEnviando(true);

    try {
      await enviarMensajeContacto({
        nombre: nombre.trim(),
        email: correo.trim().toLowerCase(),
        mensaje: mensajeLimpio,
      });

      setEnviado(true);
      setNombre('');
      setCorreo('');
      setMensaje('');
    } catch (err) {
      console.error('Error al enviar mensaje de contacto:', err);
      setErrorMsg('No se pudo enviar tu mensaje. Verifica que el servidor esté activo.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="contact-page">
      <section className="contact-hero">
        <span className="contact-eyebrow">SERVICIO AL CLIENTE</span>
        <h1>Contacto</h1>
        <p>¿Tienes dudas? Escríbenos y te responderemos a la brevedad.</p>
      </section>

      <section className="contact-content">
        <div className="contact-card">
          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="contact-name">Nombre</label>
              <input
                type="text"
                id="contact-name"
                required
                maxLength={40}
                placeholder="Tu nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-email">Correo electrónico</label>
              <input
                type="email"
                id="contact-email"
                required
                placeholder="tu@correo.com"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-message">Mensaje</label>
              <textarea
                id="contact-message"
                required
                rows="4"
                maxLength={500}
                placeholder="Escribe tu consulta (mínimo 10 caracteres)..."
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
              />
            </div>

            <button type="submit" className="contact-submit-btn" disabled={enviando}>
              {enviando ? 'Enviando...' : 'Enviar mensaje'}
            </button>
          </form>

          {errorMsg && (
            <div style={{ color: '#ff6b6b', marginTop: '1rem', textAlign: 'center', fontWeight: 600 }}>
              {errorMsg}
            </div>
          )}

          {enviado && (
            <div className="contact-success-msg">
              ¡Mensaje enviado con éxito! Te responderemos a la brevedad.
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Contacto;