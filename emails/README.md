# Correos con diseño propio (EmailJS)

Esta carpeta tiene las dos plantillas HTML con los colores del portafolio:

| Archivo | Quién lo recibe |
|---|---|
| `notificacion.html` | Tú, cada vez que alguien escribe en el formulario |
| `respuesta-automatica.html` | La persona que escribió, como confirmación |

El formulario envía con **EmailJS** cuando está configurado y, si no, sigue
usando **FormSubmit** como hasta ahora. El plan gratuito de EmailJS permite
200 correos al mes (cada contacto gasta 2: notificación y respuesta).

## Configuración (unos 10 minutos)

1. **Crea la cuenta** en <https://www.emailjs.com> (botón *Sign Up Free*).

2. **Conecta tu Gmail.** En *Email Services* → *Add New Service* → *Gmail* →
   *Connect Account* y autoriza tu cuenta. Copia el **Service ID**
   (por ejemplo `service_abc123`).

3. **Plantilla de notificación.** En *Email Templates* → *Create New Template*:
   - **Subject:** `{{subject}}`
   - **To Email:** `luisgerardomancilla3698@gmail.com`
   - **From Name:** `Portafolio`
   - **Reply To:** `{{email}}`
   - **Content:** pulsa *Edit Content* → *Code Editor* y pega todo el
     contenido de `notificacion.html`.
   - Guarda y copia el **Template ID** (por ejemplo `template_xyz789`).

4. **Plantilla de respuesta automática.** Crea otra plantilla:
   - **Subject:** `Recibí tu mensaje, {{name}}`
   - **To Email:** `{{email}}`
   - **From Name:** `Luis Gerardo Mancilla`
   - **Reply To:** `luisgerardomancilla3698@gmail.com`
   - **Content:** pega todo el contenido de `respuesta-automatica.html`.
   - Guarda y copia su **Template ID**.

5. **Copia tu Public Key** en *Account* → *General* → *Public Key*.

6. **Protege la cuenta.** En *Account* → *Security*, activa
   *Allowed domains* y añade `luis3698.github.io` (y `localhost` si quieres
   probar en local). Así nadie puede usar tus claves desde otro sitio.

7. **Pega los valores** al inicio de la sección "Formulario de contacto" en
   `assets/js/main.js`:

   ```js
   const EMAILJS = {
     publicKey: "TU_PUBLIC_KEY",
     serviceId: "service_abc123",
     templateId: "template_notificacion",
     autoReplyTemplateId: "template_respuesta",
   };
   ```

   Estos valores son públicos por diseño (EmailJS está hecho para usarse
   desde el navegador); la protección real es la lista de dominios del paso 6.

8. **Prueba** enviando un mensaje desde el sitio. Revisa también la carpeta
   de spam la primera vez.

## Variables disponibles en las plantillas

| Variable | Contenido |
|---|---|
| `{{name}}` | Nombre de quien escribe |
| `{{email}}` | Su correo |
| `{{tema}}` | Tema elegido en el formulario |
| `{{message}}` | El mensaje |
| `{{subject}}` | Asunto ya armado: `Portafolio: Tema (de Nombre)` |
| `{{fecha}}` | Fecha y hora del envío |

Si cambias colores o textos, edita los archivos de esta carpeta y vuelve a
pegarlos en EmailJS: la web no los lee directamente.
