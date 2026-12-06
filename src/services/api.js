const API_URL = import.meta.env.VITE_API_URL || "https://gamebits-backend.onrender.com/api";

const getAuthHeaders = (conJson = true) => {
  const headers = {};
  if (conJson) {
    headers['Content-Type'] = 'application/json';
  }
  const usuarioGuardado = localStorage.getItem('gamebites_user');
  if (usuarioGuardado) {
    try {
      const usuario = JSON.parse(usuarioGuardado);
      if (usuario?.token) {
        headers['Authorization'] = `Bearer ${usuario.token}`;
      }
    } catch {
      // Ignorar si localStorage tiene formato inválido
    }
  }
  return headers;
};

const mapProductoFrontend = (p) => ({
  id: p.id,
  name: p.nombre,
  category: p.franquicia || 'General',
  type:
    p.tipo ||
    (p.imagenUrl?.includes('box-') ||
    p.nombre?.toLowerCase().includes('box') ||
    p.nombre?.toLowerCase().includes('cofre')
      ? 'box'
      : 'individual'),
  image: p.imagenUrl,
  price: Number(p.precio),
  description: p.descripcion,
  stock: p.stock ?? 50,
});

const mapProductoBackend = (p) => ({
  nombre: p.name,
  franquicia: p.category,
  imagenUrl: p.image,
  precio: p.price,
  descripcion: p.description,
  stock: p.stock ?? 50,
});

export const getProductos = async () => {
  const res = await fetch(`${API_URL}/productos`);
  if (!res.ok) throw new Error('Error al obtener productos');
  const data = await res.json();
  return data.map(mapProductoFrontend);
};

export const getProductoPorId = async (id) => {
  const res = await fetch(`${API_URL}/productos/${id}`);
  if (!res.ok) throw new Error('Error al obtener el producto');
  const data = await res.json();
  return mapProductoFrontend(data);
};

export const crearProducto = async (producto) => {
  const res = await fetch(`${API_URL}/productos`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(mapProductoBackend(producto)),
  });
  if (res.status === 401 || res.status === 403) {
    throw new Error('No autorizado (403): Tu sesión expiró o no tienes rol ADMIN.');
  }
  if (!res.ok) throw new Error('Error al crear producto');
  const data = await res.json();
  return mapProductoFrontend(data);
};

export const actualizarProducto = async (id, producto) => {
  const res = await fetch(`${API_URL}/productos/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify(mapProductoBackend(producto)),
  });
  if (res.status === 401 || res.status === 403) {
    throw new Error('No autorizado (403): Tu sesión expiró o no tienes rol ADMIN.');
  }
  if (!res.ok) throw new Error('Error al actualizar producto');
  const data = await res.json();
  return mapProductoFrontend(data);
};

export const eliminarProducto = async (id) => {
  const res = await fetch(`${API_URL}/productos/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(false),
  });
  if (res.status === 401 || res.status === 403) {
    throw new Error('No autorizado (403): Tu sesión expiró o no tienes rol ADMIN.');
  }
  if (!res.ok) throw new Error('Error al eliminar producto');
};

export const loginUsuario = async ({ email, password }) => {
  const res = await fetch(`${API_URL}/usuarios/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const errorMsg = await res.text();
    throw new Error(errorMsg || 'Correo o contraseña incorrectos.');
  }
  const u = await res.json();
  return {
    id: u.id,
    name: u.nombre,
    email: u.email,
    role: (u.rol || 'CLIENTE').toLowerCase() === 'admin' ? 'admin' : 'client',
    token: u.token,
  };
};

export const registrarUsuario = async ({ name, email, password }) => {
  const res = await fetch(`${API_URL}/usuarios/registro`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nombre: name,
      email,
      password,
      rol: 'CLIENTE',
    }),
  });
  if (!res.ok) {
    const errorMsg = await res.text();
    throw new Error(errorMsg || 'El correo ya se encuentra registrado.');
  }
  const u = await res.json();
  return {
    id: u.id,
    name: u.nombre,
    email: u.email,
    role: (u.rol || 'CLIENTE').toLowerCase() === 'admin' ? 'admin' : 'client',
    token: u.token,
  };
};

export const crearPedido = async (pedido) => {
  const res = await fetch(`${API_URL}/pedidos`, {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(pedido),
  });
  if (!res.ok) {
    const errorMsg = await res.text();
    throw new Error(errorMsg || 'Error al procesar el pedido');
  }
  return res.json();
};

export const getPedidos = async () => {
  const res = await fetch(`${API_URL}/pedidos`, {
    headers: getAuthHeaders(false),
  });
  if (!res.ok) throw new Error('Error al obtener pedidos');
  return res.json();
};

export const enviarMensajeContacto = async (mensaje) => {
  const res = await fetch(`${API_URL}/contacto`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(mensaje),
  });
  if (!res.ok) throw new Error('Error al enviar mensaje');
  return res.json();
};

export const getMensajesContacto = async () => {
  const res = await fetch(`${API_URL}/contacto`, {
    headers: getAuthHeaders(false),
  });
  if (!res.ok) throw new Error('Error al obtener mensajes');
  return res.json();
};