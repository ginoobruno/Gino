# Informe de Revisión Web — Ímpetu Perfumes

> Auditoría realizada en modo **solo lectura** por dos agentes especializados (`accesibilidad` y `texto-diseno`). **No se ha modificado ningún archivo del proyecto.**

---

## Resumen Ejecutivo

| Área | Alta | Media | Baja | Total |
| :--- | :---: | :---: | :---: | :---: |
| **Accesibilidad (WCAG 2.1 AA)** | 7 | 9 | 5 | **21** |
| **Texto y Redacción** | 1 | 5 | 3 | **9** |
| **Diseño Visual y CSS** | 2 | 3 | 2 | **7** |
| **Total** | **10** | **17** | **10** | **37** |

### Prioridades inmediatas (Severidad Alta)
1. **Dato erróneo en catálogo (`stock.js:17-19`):** *"Very Good Girl"* (Carolina Herrera) está categorizado como `"Masculino"`.
2. **Contraste insuficiente (`styles.css:7`):** `--slate-500` (`#627d98`) no alcanza el ratio mínimo 4.5:1 sobre blanco (4.28:1) ni sobre `--bg-soft` (4.02:1).
3. **Teclado y foco (`styles.css:531`, `app.js:346-356`, `index.html:153-161`, `admin.html:45`):** Falta `:focus-visible` global, el drawer `#cartDrawer` no atrapa ni restaura el foco, `.filter-tabs` declara `role="tablist"` sin soporte de flechas, y `.file-label input { display: none; }` excluye la carga de fotos del teclado en administración.
4. **Etiquetas faltantes en administración (`admin.html:162, 279, 285`):** Buscador `#adminSearch`, inputs de precio en tabla y botón `✕` (`data-photo-clear`) sin `label` ni `aria-label`.
5. **Layout móvil (`styles.css:75-81, 906-912, 1205-1211`, `admin.html:50-62`):** El header de administración desborda en pantallas pequeñas y el botón flotante `.floating-cart-btn` tapa el footer en móvil.

---

## 1. Informe de Accesibilidad (WCAG 2.1 AA)

### Severidad Alta
1. **Contraste insuficiente de `--slate-500`** — `styles.css:7`
   - **Problema:** `#627d98` logra **4.28:1** sobre `--white` (`#ffffff`) y **4.02:1** sobre `--bg-soft` (`#f6f8fb`), por debajo del mínimo AA de **4.5:1**. Afecta a `.brand-sub`, `.section-eyebrow`, `.catalog-meta`, `.product-category`, `.product-ml`, `.btn-text-danger` y `th` en `admin.html`.
   - **Recomendación:** Oscurecer `--slate-500` a al menos `#526d87` (≥ 4.9:1 sobre `#f6f8fb`) o usar `--slate-600` (`#486581`, 6.08:1 sobre blanco).

2. **Ausencia de `:focus-visible` y eliminación de `outline`** — `styles.css:531-538`
   - **Problema:** No existen estilos `:focus-visible` globales y `.search-box input` usa `outline: none;` reemplazándolo solo por cambio de borde.
   - **Recomendación:** Definir un anillo `:focus-visible` de alto contraste (`outline: 2px solid var(--navy-700); outline-offset: 2px`) para fondos claros y oscuros.

3. **Drawer modal sin gestión ni atrapamiento de foco** — `app.js:346-356` | `index.html:301-345`
   - **Problema:** Al abrir `#cartDrawer`, no se mueve el foco al drawer, no hay *focus trapping* (`Tab` sigue recorriendo la página de fondo), el fondo no queda `inert`, y al cerrar no se restaura el foco al disparador.
   - **Recomendación:** Guardar `document.activeElement`, mover foco al drawer, atrapar `Tab`/`Shift+Tab`, aplicar `inert` al contenido de fondo y restaurar el foco en `closeDrawer`.

4. **Patrón ARIA `tablist` incompleto en filtros** — `index.html:153-161` | `app.js:398-408`
   - **Problema:** `.filter-tabs` usa `role="tablist"` y `role="tab"`, pero no implementa navegación con `ArrowLeft`/`ArrowRight`, *roving tabindex*, ni `aria-controls`/`role="tabpanel"`.
   - **Recomendación:** Implementar navegación completa de tabs o cambiar a botones estándar dentro de `role="group"` con `aria-pressed="true/false"`.

5. **Input de archivo inaccesible por teclado** — `admin.html:45` | `admin.html:275-278`
   - **Problema:** `.file-label input { display: none; }` saca el `<input type="file">` del orden de tabulación.
   - **Recomendación:** Ocultar visualmente con `.sr-only` y estilizar el foco con `.file-label:focus-within`.

6. **Botón solo-icono sin nombre accesible (`data-photo-clear`)** — `admin.html:279`
   - **Problema:** Solo contiene `✕` y `title="Quitar foto"`, sin `aria-label`.
   - **Recomendación:** Añadir `aria-label="Quitar foto de ..."` y envolver `✕` en `<span aria-hidden="true">✕</span>`.

7. **Inputs sin etiqueta en administración (`#adminSearch` y precios en tabla)** — `admin.html:162` | `admin.html:285`
   - **Problema:** `#adminSearch` solo usa `placeholder` y los inputs `data-field="precio"` no tienen `<label>` ni `aria-label`.
   - **Recomendación:** Asociar `<label class="sr-only">` o `aria-label` descriptivo en cada input.

### Severidad Media
- **Semántica del drawer (`index.html:301-308`):** `<aside role="dialog">` mezcla un landmark con `role="dialog"`. Usar `<div role="dialog">` o `<dialog>`.
- **SVG placeholder sin `role="img"` (`app.js:129-141`):** `createBottlePlaceholder()` usa `aria-label` en `<svg>` sin `role="img"`, provocando lectura de textos internos redundantes. Marcar como `aria-hidden="true"` o añadir `role="img"`.
- **Glifo `✕` expuesto en `#closeCartBtn` (`index.html:314-316`):** Envolver `✕` en `<span aria-hidden="true">✕</span>`.
- **Contraste en botón agotado (`styles.css:744-748`):** `.add-btn:disabled` tiene 3.27:1 (`--slate-500` sobre `--slate-200`). Mejorar a `--slate-600` para facilitar lectura.
- **Falta de *skip link* (`index.html:19`):** Agregar enlace "Saltar al contenido" al inicio del `<body>`.
- **Retorno de foco en menú móvil (`index.html:69-76`, `app.js:358-363, 454`):** Devolver foco a `#mobileMenuBtn` al cerrar con `Escape`.
- **Movimiento reducido (`styles.css:32-34`):** Envolver `scroll-behavior: smooth;` en `@media (prefers-reduced-motion: no-preference)`.
- **`<textarea id="bulkInput">` sin etiqueta (`admin.html:150-151`):** Asociar `<label>` y `aria-describedby`.
- **Botones `.toggle-pill` sin estado (`admin.html:286-289`):** Añadir `aria-pressed` y `aria-label` con columna y perfume.
- **Regiones `aria-live` faltantes (`app.js:246-344`, `admin.html:72, 267, 348`):** Anunciar cambios del carrito y reubicar foco al vaciar el drawer; reemplazar `alert()` de importación masiva por región `aria-live="polite"`.

### Severidad Baja
- **Salto de encabezado en drawer (`app.js:280`):** Se usa `<h4>` debajo de `<h2 id="drawerTitle">` (`index.html:311`); cambiar a `<h3>`.
- **Tabla de stock (`admin.html:165-178`):** Añadir `<caption>` o `aria-labelledby`, `scope="col"` en `<th>` y texto `.sr-only` ("Acciones") en la última columna vacía.
- **Logo en `.brand` (`admin.html:51-57`, `index.html:23-29`):** Añadir `aria-label` en `admin.html` y usar `alt=""` en imágenes decorativas junto al texto de marca.
- **Atributo `alt` en preview y tabla (`admin.html:134, 274`):** Escapar comillas en `p.nombre` y mejorar `alt="Vista previa"`.
- **Botones repetidos (`app.js:185-216, 292`, `admin.html:290`):** Incluir el nombre del perfume en `aria-label` de `"+ Agregar"`, `"Quitar"` y `"Eliminar"`.

---

## 2. Informe de Texto y Redacción

### Severidad Alta
1. **Categoría incorrecta en producto** — `stock.js:17-19`
   - **Problema:** `"Very Good Girl"` (Carolina Herrera) tiene `"categoria": "Masculino"`.
   - **Recomendación:** Cambiar a `"Femenino"`.

### Severidad Media
2. **Falta de tilde en la marca ("Impetu" vs "Ímpetu")** — `index.html:6, 9, 90, 113, 279`
   - **Problema:** El título SEO (`index.html:6`), meta description (`index.html:9`), hero (`index.html:90`), `aria-label` (`index.html:113`) y footer (`index.html:279`) omiten la tilde, mientras que el logo y `stock.js:2` usan `"Ímpetu"`.
   - **Recomendación:** Unificar a `"Ímpetu Perfumes"` en todo el sitio.

3. **Instrucción de botón que no coincide con la UI** — `index.html:211` | `app.js:189`
   - **Problema:** El paso 2 indica pulsar `"Agregar al pedido"`, pero el botón real dice `"+ Agregar"`.
   - **Recomendación:** Alinear ambos textos.

4. **Promesa de información inexistente** — `index.html:204` | `app.js:191-220`
   - **Problema:** El paso 1 menciona *"familias olfativas, notas y precios"*, pero las tarjetas no muestran notas ni familias olfativas.
   - **Recomendación:** Ajustar el texto a *"Revisa las categorías, marcas y precios disponibles"* o agregar el campo `notas` en `stock.js`.

5. **CTAs imprecisos respecto a su acción** — `index.html:94` | `index.html:296`
   - **Problema:** En el hero, `"Consultar por WhatsApp"` solo hace scroll a `#contacto`; en el botón flotante, `"Enviar por WhatsApp →"` abre el drawer, no envía el mensaje.
   - **Recomendación:** Usar `"Ir a contacto"` / `"Asesoramiento directo"` en el hero y `"Ver selección →"` o `"Revisar pedido →"` en el botón flotante.

6. **Contradicción de formato WhatsApp y falta de feedback en admin** — `admin.html:84` | `stock.js:3`
   - **Problema:** El label pide `5491112345678` (sin `+`), pero `stock.js:3` tiene `"+5492604603113"`. Además, `admin.html:323-350` usa `alert()` si hay éxito y no muestra aviso si falla o está vacío (`added === 0`), ni confirmación al guardar/eliminar/descargar.
   - **Recomendación:** Unificar formato sin `+` y añadir mensajes de estado inline/toast en `admin.html`.

### Severidad Baja
- **Microcopy redundante e inconsistente (`app.js:52, 171-186, 252, 258, 283`):** Se duplica `"Stock Inmediato"` / `"Entrega inmediata"` y `"Nuevo Ingreso"` / `"Nuevo ingreso"`, además de variar `"Agotado"` vs `"Sin stock"` y los textos de precio a consultar.
- **Estado vacío sin botón de recuperación (`app.js:151-158`):** Agregar botón `"Mostrar todos"` para limpiar filtros.
- **Ortografía y ejemplos menores (`index.html:243`, `stock.js:7`, `admin.html:124, 151`):** `"Lunes a Sábado ... hs"` → `"Lunes a sábado ... h"`; clarificar `"Precio propio (0 = usa general)"` y alinear ejemplo `35000` con `30000` de `stock.js`.

---

## 3. Informe de Diseño Visual y CSS

### Severidad Alta
1. **Desbordamiento en header de `admin.html` en móvil** — `admin.html:50-62` | `styles.css:75-81`
   - **Problema:** `.header-inner` no hace `flex-wrap: wrap` ni tiene media query en `admin.html`. En 360–480 px, el logo junto a `"← Ver tienda"` y `"Descargar stock.js actualizado"` desborda o aplasta la marca.
   - **Recomendación:** Habilitar `flex-wrap: wrap` o apilar acciones en `@media (max-width: 640px)` y acortar el texto del botón en móvil.

2. **Botón flotante tapa el footer en móvil** — `styles.css:906-912` | `styles.css:1205-1211`
   - **Problema:** En `<= 640px`, `.floating-cart-btn` fijo en la parte inferior cubre el footer cuando hay productos seleccionados.
   - **Recomendación:** Añadir `padding-bottom: 5.5rem` al `footer` (o al `body` con carrito activo) en `@media (max-width: 640px)`.

### Severidad Media
3. **Inconsistencia de cache-busting entre páginas** — `index.html:17` | `admin.html:13`
   - **Problema:** `index.html` usa `?v=2` para `styles.css` y `stock.js`, mientras `admin.html` no lo incluye.
   - **Recomendación:** Unificar la estrategia de versionado en ambos HTML.

4. **Falta de estados `:hover`, `:active` y `:disabled` en controles** — `styles.css:485-506` | `admin.html:23-38`
   - **Problema:** `.icon-btn`, `.qty-btn`, `.remove-item-btn` y `.toggle-pill` carecen de `:hover`/`:active`; `.btn` no define `:disabled`; los inputs de `admin.html` no tienen `:focus` consistente.
   - **Recomendación:** Completar la matriz de estados interactivos en `styles.css` y `admin.html`.

5. **Ergonomía de filtros y botones en móvil** — `styles.css:479-483` | `styles.css:1175-1218` | `admin.html:139`
   - **Problema:** Los 7 `.filter-btn` ocupan 3–4 filas en móvil; los botones de `.hero-actions` quedan con anchos desiguales; en `admin.html:139`, `margin-left: auto` deja el submit desalineado al hacer wrap.
   - **Recomendación:** Hacer `.filter-tabs` deslizable horizontalmente (`overflow-x: auto; flex-wrap: nowrap`) o más compacto en móvil, y dar `width: 100%` a los botones apilados.

### Severidad Baja
- **Reutilización semántica impropia y CSS muerto (`admin.html:59, 154, 162, 279, 290`, `styles.css:55-58, 653-664`):** `admin.html` reutiliza `.filter-btn` y `.remove-item-btn`; `#adminSearch` usa estilos inline con `min-width: 250px`; `styles.css:55-58` omite `select, textarea` en `font-family: inherit`; `.product-notes` no se utiliza.
- **Uso del logo en header y hero (`index.html:24, 98-108`, `styles.css:89-96, 1160-1162`):** `img/logo-impetu.jpg` incluye texto debajo del isotipo que resulta ilegible a `44x44px` en el header y se repite en grande en `.hero-card`.
