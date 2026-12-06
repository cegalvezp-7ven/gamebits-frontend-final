import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  getProductos,
  crearProducto,
  eliminarProducto,
  getPedidos,
  getMensajesContacto,
} from '../services/api';
import { subirImagenImgBB } from '../services/imgbb';
import { validarProducto } from '../utils/validators';
import Price from '../components/atoms/Price';
import LoadingScreen from '../components/molecules/LoadingScreen';
import '../styles/pages/Admin.css';

function Admin() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'ventas';

  const [productos, setProductos] = useState([]);
  const [ordenes, setOrdenes] = useState([]);
  const [mensajes, setMensajes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [subiendoImg, setSubiendoImg] = useState(false);
  const [formError, setFormError] = useState('');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [image, setImage] = useState('');
  const [archivoImagen, setArchivoImagen] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [price, setPrice] = useState('');
  const [type, setType] = useState('individual');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const usuarioGuardado = localStorage.getItem('gamebites_user');
    const usuario = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;

    if (!usuario || usuario.role !== 'admin') {
      navigate('/login');
      return;
    }

    const cargarDatosAdmin = async () => {
      try {
        setCargando(true);
        const requiereEspera = ['ventas', 'catalogo', 'mensajes'].includes(tab);
        const tiempoMinimo = requiereEspera
          ? new Promise((resolve) => setTimeout(resolve, 2500))
          : Promise.resolve();

        const [productosDB, pedidosDB, mensajesDB] = await Promise.all([
          getProductos(),
          getPedidos().catch(() => []),
          getMensajesContacto().catch(() => []),
          tiempoMinimo,
        ]);

        setProductos(productosDB);
        setMensajes(mensajesDB);

        const ordenesFormateadas = pedidosDB.map((order) => ({
          id: order.id,
          fecha: order.fecha
            ? new Date(order.fecha).toLocaleDateString('es-CL')
            : new Date().toLocaleDateString('es-CL'),
          cliente: order.clienteEmail || 'Cliente',
          detalle: order.detalleProductos || 'Pedido registrado',
          total: Number(order.total || 0),
        }));

        setOrdenes(ordenesFormateadas);
      } catch (err) {
        console.error('Error al cargar datos del panel admin:', err);
      } finally {
        setCargando(false);
      }
    };

    cargarDatosAdmin();
  }, [navigate, tab]);

  const totalVentas = ordenes.reduce((acc, order) => acc + order.total, 0);

  const handleSeleccionarArchivo = (e) => {
    const file = e.target.files?.[0];
    setFormError('');
    if (!file) {
      setArchivoImagen(null);
      setPreviewUrl('');
      return;
    }
    setArchivoImagen(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleAgregarProducto = async (e) => {
    e.preventDefault();
    setFormError('');

    const imagenReferencia = archivoImagen ? archivoImagen.name : image;
    const errorValidacion = validarProducto({
      name: title,
      category,
      image: imagenReferencia,
      price,
      description,
    });

    if (errorValidacion) {
      setFormError(errorValidacion);
      return;
    }

    setGuardando(true);

    try {
      let rutaImagenFinal = '';

      if (archivoImagen) {
        setSubiendoImg(true);
        rutaImagenFinal = await subirImagenImgBB(archivoImagen);
        setSubiendoImg(false);
      } else {
        const imgLimpia = image.trim();
        rutaImagenFinal =
          /^https?:\/\//i.test(imgLimpia) || imgLimpia.startsWith('/images/')
            ? imgLimpia
            : `/images/${imgLimpia}`;
      }

      const nuevoProducto = await crearProducto({
        name: title.trim(),
        category: category.trim().toUpperCase(),
        image: rutaImagenFinal,
        price: Number(price),
        type,
        description: description.trim(),
      });

      setProductos([nuevoProducto, ...productos]);
      alert('¡Producto agregado con éxito en la base de datos!');
      setTitle('');
      setCategory('');
      setImage('');
      setArchivoImagen(null);
      setPreviewUrl('');
      setPrice('');
      setType('individual');
      setDescription('');
    } catch (err) {
      console.error(err);
      setFormError(`No se pudo guardar el producto: ${err.message}`);
    } finally {
      setSubiendoImg(false);
      setGuardando(false);
    }
  };

  const handleEliminarProducto = async (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este producto de la base de datos?')) {
      try {
        await eliminarProducto(id);
        setProductos(productos.filter((p) => p.id !== id));
      } catch (err) {
        console.error(err);
        alert(`No se pudo eliminar el producto: ${err.message}`);
      }
    }
  };

  return (
    <main className="admin-page">
      <section className="admin-hero">
        <span className="admin-eyebrow">PANEL DE ADMINISTRACIÓN</span>
        <h1>
          {tab === 'ventas' && 'Ventas y Métricas'}
          {tab === 'nuevo' && 'Agregar Nuevo Producto'}
          {tab === 'catalogo' && 'Gestión de Catálogo'}
          {tab === 'mensajes' && 'Mensajes de Contacto'}
        </h1>
        <p>
          {tab === 'ventas' && 'Revisa métricas de ingresos y pedidos realizados en la tienda.'}
          {tab === 'nuevo' && 'Publica nuevos chocolates individuales o cajas coleccionables.'}
          {tab === 'catalogo' && 'Administra los productos activos en la base de datos.'}
          {tab === 'mensajes' && 'Consultas enviadas por los usuarios desde la sección de contacto.'}
        </p>
      </section>

      <section className="admin-content">
        {tab === 'ventas' && (
          <>
            <div className="admin-metrics-grid">
              <div className="metric-card metric-sales">
                <h4>Ventas Totales</h4>
                <Price amount={totalVentas} className="metric-value" />
              </div>
              <div className="metric-card metric-orders">
                <h4>Pedidos Procesados</h4>
                <span className="metric-value">{ordenes.length}</span>
              </div>
            </div>

            <div className="admin-section-card">
              <h2>Historial de Ventas</h2>
              {cargando ? (
                <LoadingScreen message="Cargando registro de ventas" />
              ) : (
                <div className="table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th># Orden</th>
                        <th>Fecha</th>
                        <th>Cliente</th>
                        <th>Detalle de Productos</th>
                        <th className="text-right">Total Pagado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ordenes.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="empty-table-msg">
                            Aún no se han registrado ventas.
                          </td>
                        </tr>
                      ) : (
                        ordenes.map((order) => (
                          <tr key={order.id}>
                            <td className="order-id">#{order.id}</td>
                            <td className="text-muted">{order.fecha}</td>
                            <td>{order.cliente}</td>
                            <td>{order.detalle}</td>
                            <td className="text-right">
                              <Price amount={order.total} />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {tab === 'nuevo' && (
          <div className="admin-section-card">
            <h2>Agregar Nuevo Producto / Box</h2>

            {formError && (
              <div style={{ color: '#ff6b6b', marginBottom: '1rem', fontWeight: 600 }}>
                {formError}
              </div>
            )}

            <form className="admin-form" onSubmit={handleAgregarProducto} noValidate>
              <div className="form-group">
                <label htmlFor="admin-title">Nombre:</label>
                <input
                  type="text"
                  id="admin-title"
                  required
                  maxLength={60}
                  placeholder="Ej: Choco-Shield XL"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="admin-category">Categoría (Franquicia):</label>
                <input
                  type="text"
                  id="admin-category"
                  required
                  placeholder="Ej: FORTNITE"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="admin-file">Subir Imagen a ImgBB (JPG, PNG, WEBP):</label>
                <input
                  type="file"
                  id="admin-file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleSeleccionarArchivo}
                />
              </div>

              <div className="form-group">
                <label htmlFor="admin-img">O pegar URL / archivo local:</label>
                <input
                  type="text"
                  id="admin-img"
                  disabled={Boolean(archivoImagen)}
                  placeholder="Ej: https://i.ibb.co/... o shield.jpg"
                  value={archivoImagen ? archivoImagen.name : image}
                  onChange={(e) => setImage(e.target.value)}
                />
              </div>

              {previewUrl && (
                <div className="form-group full-width">
                  <label>Vista previa de la imagen a subir:</label>
                  <img
                    src={previewUrl}
                    alt="Vista previa"
                    style={{
                      width: '120px',
                      height: '120px',
                      objectFit: 'cover',
                      borderRadius: '10px',
                      border: '1px solid #00f2fe',
                    }}
                  />
                </div>
              )}

              <div className="form-group">
                <label htmlFor="admin-price">Precio ($ CLP):</label>
                <input
                  type="number"
                  id="admin-price"
                  required
                  min={500}
                  placeholder="Ej: 12990"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="admin-type">Tipo:</label>
                <select
                  id="admin-type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option value="individual">Individual (Productos)</option>
                  <option value="box">Box (Promociones)</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label htmlFor="admin-desc">Descripción:</label>
                <textarea
                  id="admin-desc"
                  required
                  rows="3"
                  maxLength={500}
                  placeholder="Descripción detallada del producto (mínimo 10 caracteres)..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="form-actions full-width">
                <button type="submit" className="admin-submit-btn" disabled={guardando}>
                  {subiendoImg
                    ? 'Subiendo imagen a ImgBB...'
                    : guardando
                    ? 'Guardando en base de datos...'
                    : 'Guardar Producto'}
                </button>
              </div>
            </form>
          </div>
        )}

        {tab === 'catalogo' && (
          <div className="admin-section-card">
            <h2>Catálogo Existente ({productos.length})</h2>
            {cargando ? (
              <LoadingScreen message="Cargando inventario maestro" />
            ) : (
              <div className="table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Producto</th>
                      <th>Categoría</th>
                      <th>Tipo</th>
                      <th>Precio</th>
                      <th className="text-center">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productos.map((prod) => (
                      <tr key={prod.id}>
                        <td>{prod.id}</td>
                        <td className="product-title">{prod.name}</td>
                        <td className="product-category">{prod.category}</td>
                        <td className="text-muted">
                          {prod.type === 'box' ? 'Box' : 'Individual'}
                        </td>
                        <td>
                          <Price amount={prod.price} />
                        </td>
                        <td className="text-center">
                          <button
                            type="button"
                            className="admin-delete-btn"
                            onClick={() => handleEliminarProducto(prod.id)}
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'mensajes' && (
          <div className="admin-section-card">
            <h2>Mensajes de Contacto ({mensajes.length})</h2>
            {cargando ? (
              <LoadingScreen message="Cargando bandeja de entrada" />
            ) : (
              <div className="table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Correo</th>
                      <th>Mensaje</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mensajes.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="empty-table-msg">
                          No hay mensajes recibidos.
                        </td>
                      </tr>
                    ) : (
                      mensajes.map((msg) => (
                        <tr key={msg.id}>
                          <td className="order-id">#{msg.id}</td>
                          <td className="product-title">{msg.nombre}</td>
                          <td>{msg.email}</td>
                          <td>{msg.mensaje}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

export default Admin;