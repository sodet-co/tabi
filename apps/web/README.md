# @tabi/web — sitio público

Presenta Tabi: inicio, una página por módulo (`/carta`, `/sala`, `/cocina`, `/caja`) y
`/contacto`. Es estático; "Entrar" lleva a la app del producto (`NEXT_PUBLIC_TABI_APP_URL`).
Ver el README de la raíz para correrlo.

## Cómo está armado

- `lib/modulos.ts`: textos de los cuatro módulos. El inicio y las páginas internas leen de ahí.
- `estilos/sitio.css`: los "mundos" de color. Una sección con `data-mundo="hoja"` pinta toda la
  página al llegar al centro de la pantalla. Dentro de las secciones se usan `var(--texto)`,
  `var(--texto-suave)`, `var(--linea-mundo)` y `var(--acento)`, nunca colores fijos.
- `componentes/sitio/pagina.tsx`: activa los mundos y las apariciones (`data-revelar`,
  `data-escalonado` con hijos `data-item`, y el componente `Palabras`).
- `componentes/demos/`: una demo interactiva por módulo, con datos inventados y sin servidor.
- `componentes/contacto/comanda.tsx`: cuatro preguntas que arman un mensaje de WhatsApp para
  `NEXT_PUBLIC_TABI_WHATSAPP_VENTAS`. No guarda nada.
