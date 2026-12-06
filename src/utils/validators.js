// Lista de palabras/nombres reservados o no permitidos
const NOMBRES_PROHIBIDOS = [
  'admin',
  'administrator',
  'administrador',
  'root',
  'system',
  'soporte',
  'support',
  'gamebits',
  'gamebites',
  'moderador',
  'staff',
  'null',
  'undefined',
];
//validaciones explicadas para un buen reconocimiento
// Expresión regular estricta para correos electrónicos
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Solo letras, números, espacios, guiones y guiones bajos (3 a 25 caracteres)
const USERNAME_REGEX = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ _-]{3,25}$/;

// Solo letras y espacios para nombres reales (2 a 40 caracteres)
const NOMBRE_REAL_REGEX = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{2,40}$/;

export function validarEmail(email) {
  const limpio = (email || '').trim().toLowerCase();
  if (!limpio) return 'El correo electrónico es obligatorio.';
  if (!EMAIL_REGEX.test(limpio)) {
    return 'Ingresa un correo electrónico válido (ej: usuario@dominio.com).';
  }
  return null;
}

export function validarNombreUsuario(nombre) {
  const limpio = (nombre || '').trim();
  if (!limpio) return 'El nombre de usuario es obligatorio.';
  if (limpio.length < 3 || limpio.length > 25) {
    return 'El nombre de usuario debe tener entre 3 y 25 caracteres.';
  }
  if (!USERNAME_REGEX.test(limpio)) {
    return 'El nombre de usuario solo puede contener letras, números, espacios y guiones.';
  }
  if (NOMBRES_PROHIBIDOS.includes(limpio.toLowerCase())) {
    return `El nombre "${limpio}" está reservado y no está permitido.`;
  }
  return null;
}

export function validarNombreContacto(nombre) {
  const limpio = (nombre || '').trim();
  if (!limpio) return 'Tu nombre es obligatorio.';
  if (!NOMBRE_REAL_REGEX.test(limpio)) {
    return 'El nombre solo debe contener letras y espacios (entre 2 y 40 caracteres).';
  }
  if (NOMBRES_PROHIBIDOS.includes(limpio.toLowerCase())) {
    return `El nombre "${limpio}" no está permitido en el formulario.`;
  }
  return null;
}

export function validarPassword(password) {
  if (!password) return 'La contraseña es obligatoria.';
  if (password.length < 6) return 'La contraseña debe tener al menos 6 caracteres.';
  if (password.length > 50) return 'La contraseña no puede superar los 50 caracteres.';
  if (/\s/.test(password)) return 'La contraseña no puede contener espacios en blanco.';
  return null;
}

export function validarProducto({ name, category, image, price, description }) {
  const nombreLimpio = (name || '').trim();
  const catLimpia = (category || '').trim();
  const imgLimpia = (image || '').trim();
  const descLimpia = (description || '').trim();
  const precioNum = Number(price);

  if (nombreLimpio.length < 3 || nombreLimpio.length > 60) {
    return 'El nombre del producto debe tener entre 3 y 60 caracteres.';
  }
  if (!/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s-]+$/.test(catLimpia) || catLimpia.length < 2) {
    return 'La categoría debe tener al menos 2 caracteres alfanuméricos.';
  }
  if (!imgLimpia) {
    return 'Debes indicar el nombre o URL de la imagen.';
  }
  const esUrlValida = /^https?:\/\/.+/i.test(imgLimpia);
  const esArchivoValido = /\.(jpg|jpeg|png|webp|gif)$/i.test(imgLimpia);
  if (!esUrlValida && !esArchivoValido) {
    return 'La imagen debe terminar en .jpg, .jpeg, .png, .webp o ser una URL válida (https://...).';
  }
  if (Number.isNaN(precioNum) || precioNum < 500 || precioNum > 10000000) {
    return 'El precio debe ser un monto válido entre $500 y $10.000.000 CLP.';
  }
  if (descLimpia.length < 10 || descLimpia.length > 500) {
    return 'La descripción debe tener entre 10 y 500 caracteres.';
  }
  return null;
}