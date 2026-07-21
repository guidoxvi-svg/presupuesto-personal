# Libro de Cuentas — Presupuesto Personal

Registra tus gastos e ingresos del mes y calcula automáticamente cuántos **tokens en Chaturbate y Stripchat** necesitas generar para llegar al **punto de equilibrio** (no perder) y para alcanzar una **ganancia mensual del 50%**.

Es un sitio 100% estático (HTML, CSS y JavaScript puro, sin frameworks ni backend). Tus datos se guardan únicamente en el `localStorage` de tu propio navegador — nadie más los ve, ni siquiera tú si cambias de navegador o computador.

## Archivos

- `index.html` — estructura de la página
- `style.css` — estilos
- `app.js` — lógica: formularios, cálculos y guardado local

## Cómo alojarlo en GitHub Pages

1. Crea un repositorio nuevo en GitHub (puede ser público o privado si tienes GitHub Pro).
2. Sube estos tres archivos (`index.html`, `style.css`, `app.js`) a la raíz del repositorio.
3. Ve a **Settings → Pages**.
4. En **Source**, elige la rama `main` y la carpeta `/ (root)`.
5. Guarda. En un par de minutos tu sitio queda disponible en:
   `https://<tu-usuario>.github.io/<nombre-del-repositorio>/`

## Cómo funciona el cálculo

- **Punto de equilibrio**: lo mínimo que deben aportar las plataformas para que ingreso total = gastos totales (ganancia $0).
- **Meta con 50% de ganancia**: ingreso total necesario = gastos ÷ (1 − 50%) = gastos × 2, de modo que la ganancia sea la mitad de ese ingreso total.
- A ambos resultados se les resta lo que ya cubren tus ingresos fijos (préstamos, sueldos, comisiones, servicios prestados), y el resto se convierte a dólares con la tasa de cambio que ingreses, y luego a tokens según el valor del token y la comisión de cada plataforma (pestaña **Plataformas**).

## Privacidad

No hay servidor ni base de datos: todo vive en tu navegador. Si borras el historial/datos del sitio, o usas otro navegador o dispositivo, la información no estará disponible ahí.
