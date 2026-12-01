# Puente de Zardaín · propuesta web

Web estática de consulta para Puente de Zardaín. No tiene carta detallada, pedidos, reservas, pagos, cuentas ni formularios. No requiere compilación ni dependencias locales.

## Fotografías

La portada usa `puente-zardain.png`, la imagen proporcionada para esta propuesta, con crédito visible a Madrid a la Carta. Si se reemplaza por otra foto autorizada, conserva ese nombre o actualiza la lista de archivos en `index.html`. El bloque del cocido usa `cocido.png`, una imagen ilustrativa que no está confirmada como foto del plato del local; aparece identificada como «Imagen ilustrativa».

## Opiniones

La sección de reseñas carga el widget de Elfsight con el identificador incluido en `index.html`. El widget obtiene y presenta las opiniones desde el proveedor; no se consultan Google Places ni una función de Netlify y no se necesitan claves de API o Place ID en esta web.

Antes de publicar, comprueba en tu cuenta de Elfsight que el widget esté conectado a la ficha correcta de Puente de Zardaín y que el dominio publicado esté permitido en su configuración. El script externo necesita conexión a Internet y JavaScript en el navegador; revisa también las condiciones y opciones de privacidad del proveedor.

## Carta QR

La carpeta `carta/` contiene una copia estática de la carta QR para que el botón «Ver la carta» funcione también al publicar solo este proyecto. La fuente original está en `../QR-Puente-de-Zarda-n-main/QR/`; si actualizas platos o precios, sincroniza `index.html`, `style.css` y `script.js` en ambas ubicaciones.

## Probar en local

Puedes abrir `index.html` directamente o servir esta carpeta por HTTP. Por ejemplo, con Python desde esta carpeta:

```powershell
python -m http.server 8000
```

Después abre <http://localhost:8000>. Verifica que el widget se carga en móvil y escritorio; algunos ajustes de dominio o privacidad del proveedor pueden limitar su visualización local.

## Publicar en Netlify

Conecta el repositorio en Netlify y configura como **Base directory** `puente-de-zardain`. Deja **Build command** vacío y usa `.` como **Publish directory**. `netlify.toml` conserva esa configuración para publicar la web estática; no hay funciones ni compilación del sitio. No se ha publicado esta propuesta.
