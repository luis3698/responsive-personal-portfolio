# Portafolio personal — Luis Gerardo Mancilla

Sitio web personal donde presento mi perfil como Ingeniero de Sistemas, mi
experiencia profesional, mis proyectos y mis certificaciones. Está construido
con HTML, CSS y JavaScript puros, sin frameworks ni proceso de compilación.

[![Ver el sitio](https://img.shields.io/badge/Ver%20el%20sitio-2563EB?style=for-the-badge&logo=googlechrome&logoColor=white)](https://luis3698.github.io/responsive-personal-portfolio/)
[![Licencia MIT](https://img.shields.io/badge/Licencia-MIT-22C55E?style=for-the-badge)](LICENSE)

**🔗 Sitio en vivo:** <https://luis3698.github.io/responsive-personal-portfolio/>

## Contenido del sitio

| Sección | Qué muestra |
|---|---|
| **Inicio** | Presentación, cargo actual y datos clave |
| **Perfil** | Mi perfil profesional, forma de trabajo y datos de contacto |
| **Experiencia** | Línea de tiempo de 2017 a hoy, con logros por puesto |
| **Proyectos** | Seis sistemas con filtro por tipo, manuales de funcionalidad y otros desarrollos |
| **Habilidades** | Lenguajes, frameworks, bases de datos, herramientas y soporte |
| **Servicios** | Lo que ofrezco a empresas, negocios y entidades |
| **Formación** | Títulos y 12 cursos y certificaciones, visibles en la página |
| **Contacto** | Formulario que envía sin salir de la página, WhatsApp y redes |

## Funciones

- Tema claro y oscuro: sigue la preferencia del sistema y recuerda la elección.
- Visor de PDF integrado para manuales, diplomas y certificados.
- Filtro de proyectos (web, escritorio y TV).
- Formulario de contacto con validación y envío por AJAX mediante FormSubmit:
  el asunto incluye el tema elegido y quien escribe recibe una respuesta
  automática.
- Menú que resalta la sección visible y barra de progreso de lectura.
- Accesibilidad: enlace para saltar al contenido, foco visible, etiquetas en
  todos los campos y respeto por `prefers-reduced-motion`.
- SEO: metadatos Open Graph y datos estructurados `Person` (schema.org).

## Tecnologías

- **HTML5** — estructura y contenido semántico
- **CSS3** — diseño responsive con Grid y Flexbox, variables para el tema
- **JavaScript (vanilla)** — navegación, filtros, formulario y visor
- **PDF.js** y **Remix Icon** — visor de documentos e iconos, desde CDN
- **GitHub Pages** — alojamiento y despliegue automático

## Estructura del proyecto

```
.
├── index.html              # Página única con todas las secciones
├── gracias.html            # Confirmación tras enviar el formulario sin JavaScript
├── emails/                 # Plantillas HTML de correo para EmailJS y su guía
├── assets/
│   ├── css/main.css        # Estilos del sitio
│   ├── js/main.js          # Interacciones y navegación
│   ├── img/                # Imágenes, iconos y logos de tecnologías
│   └── documents/          # CV, certificados y manuales en PDF
└── .github/                # Plantillas de issues y pull requests
```

## Ejecutarlo en local

No necesita instalación ni proceso de compilación. Basta con clonar el
repositorio y abrir el archivo `index.html`:

```bash
git clone https://github.com/luis3698/responsive-personal-portfolio.git
cd responsive-personal-portfolio
```

Para evitar problemas al cargar las rutas de los PDF y las imágenes, conviene
servirlo por HTTP en lugar de abrir el archivo directamente:

```bash
python -m http.server 8000
```

Luego abre <http://localhost:8000> en el navegador.

## Despliegue

El sitio se publica automáticamente con **GitHub Pages** desde la rama `main`.
Cada push a `main` actualiza <https://luis3698.github.io/responsive-personal-portfolio/>.

## Contacto

- **Correo:** luisgerardomancilla3698@gmail.com
- **LinkedIn:** [luis-gerardo-mancilla-gamboa](https://www.linkedin.com/in/luis-gerardo-mancilla-gamboa-750327374/)
- **GitHub:** [@luis3698](https://github.com/luis3698)
- **Ubicación:** San Gil, Santander, Colombia

## Licencia

Publicado bajo la licencia [MIT](LICENSE). El código es libre de reutilizar;
los documentos personales y certificados de la carpeta `assets/documents/`
no lo son.
