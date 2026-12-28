/* Continuum · Clave de acceso del prototipo en Cloudflare Pages.
   Corre antes de entregar cualquier archivo. El usuario es "continuum" y la clave es el secreto CLAVE del proyecto.
   Si CLAVE no está definida, el sitio queda cerrado para todos. */
const USUARIO = 'continuum';

const huella = async (texto) =>
  new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto)));

/* Compara las huellas completas para no revelar cuánto de la clave calza */
const iguales = async (a, b) => {
  const [x, y] = await Promise.all([huella(a), huella(b)]);
  let distinto = 0;
  for (let i = 0; i < x.length; i++) distinto |= x[i] ^ y[i];
  return distinto === 0;
};

const leer = (cabecera) => {
  if (!cabecera || !/^Basic /i.test(cabecera)) return null;
  try {
    const bytes = Uint8Array.from(atob(cabecera.slice(6).trim()), (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
};

const cerrado = (estado, texto, extra) =>
  new Response(texto, {
    status: estado,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      ...extra,
    },
  });

export async function onRequest({ request, env, next }) {
  if (!env.CLAVE) return cerrado(503, 'Este sitio todavía no está disponible.');

  const datos = leer(request.headers.get('Authorization'));
  if (datos === null || !(await iguales(datos, `${USUARIO}:${env.CLAVE}`))) {
    return cerrado(401, 'Necesitas la clave para ver este sitio.', {
      'WWW-Authenticate': 'Basic realm="Prototipo Continuum", charset="UTF-8"',
    });
  }

  const respuesta = await next();
  const salida = new Response(respuesta.body, respuesta);
  salida.headers.set('X-Robots-Tag', 'noindex, nofollow');
  salida.headers.set('Cache-Control', 'private, no-cache');
  return salida;
}
