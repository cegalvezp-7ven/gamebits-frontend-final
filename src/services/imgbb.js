const IMGBB_API_KEY = import.meta.env.VITE_IMGBB_API_KEY;

export async function subirImagenImgBB(archivo) {
  if (!archivo) {
    throw new Error('No se seleccionó ningún archivo.');
  }

  if (!IMGBB_API_KEY) {
    throw new Error('Falta configurar VITE_IMGBB_API_KEY en las variables de entorno.');
  }

  const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!tiposPermitidos.includes(archivo.type)) {
    throw new Error('Formato no válido. Sube una imagen JPG, PNG, WEBP o GIF.');
  }

  const maxBytes = 5 * 1024 * 1024; // 5 MB máximo
  if (archivo.size > maxBytes) {
    throw new Error('La imagen supera el límite máximo permitido de 5 MB.');
  }

  const formData = new FormData();
  formData.append('image', archivo);

  const respuesta = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
    method: 'POST',
    body: formData,
  });

  const data = await respuesta.json();

  if (!respuesta.ok || !data.success) {
    throw new Error(data?.error?.message || 'Error al subir la imagen a ImgBB.');
  }

  return data.data.url;
}