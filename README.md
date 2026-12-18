# ⚔️ RoK · Biblia y Centro de Mando

Web estática para **Rise of Kingdoms**, pensada para jugadores F2P y de bajo gasto. Reúne en un solo sitio la guía de Ayuntamiento (CH 1-25), un checklist diario, fichas de comandantes y talentos, parejas de marchas, eventos con cuentas atrás, calculadoras y un chat opcional con análisis de capturas.

Está hecha con HTML, CSS y JavaScript sin frameworks ni servidor: todo se ejecuta en el navegador y tus datos se guardan solo en tu `localStorage`.

> Proyecto de aficionado. No está afiliado a Lilith Games ni a Rise of Kingdoms; los nombres pertenecen a sus propietarios.

<!-- Añade aquí una captura: ![Captura de ROK](captura.jpg) -->

## Qué incluye

- **Panel y Ayuntamiento:** guía de subida CH 2-25 con datos de una guía de alianza (falta CH13), checklist diario y planificador de aceleradores.
- **Comandantes y talentos:** fichas con pestañas (resumen, talentos, equipo, parejas y formación) y selector de uso (campo abierto, rally, guarnición, bárbaros…).
- **Mi cuenta:** marca tus comandantes, nivel, estrellas y habilidades, y compara tu progreso con el orden recomendado.
- **Marchas y parejas, eventos y ROI:** con fuentes citadas; lo que no se ha podido contrastar queda marcado como «verificar».
- **Calculadoras:** recursos (RSS), aceleradores, entrenamiento de tropas y gemas/VIP.
- **Chat:** responde con una guía local por palabras clave; con tu clave de Gemini analiza capturas de verdad.
- Búsqueda global (Ctrl+K), tema claro/oscuro y copia de seguridad exportable/importable.

## Cómo usarlo

Abre `index.html` en el navegador, o publícalo con GitHub Pages (Settings → Pages → Deploy from a branch → `main` / root).

## Chat con IA (opcional)

En «Preguntas & Capturas → Configuración de API» puedes pegar tu clave de la API de Gemini. Se guarda solo en el `localStorage` de tu navegador, nunca está en el código y no se incluye en las copias de seguridad.

## Estructura

```
index.html   interfaz y secciones
app.js       lógica y datos (módulos: Store, Router, Commanders, Chat…)
styles.css   estilos, tema claro/oscuro
fonts/       tipografías alojadas en el repo (licencias OFL incluidas)
```

## Ampliar datos

Edita los arrays de `app.js`: `DATA.commanders`, `DATA.pairings`, `DATA.events`, `DATA.glossary`, `DATA.kb`. Los datos con etiqueta «verificar» no se pudieron contrastar: revísalos en el juego.

## Seguridad

El contenido que viene de datos o del chat se escapa antes de insertarse en la página, y las miniaturas del historial solo se aceptan si son imágenes `data:image` en base64. Consulta el historial de cambios en [CHANGELOG.md](CHANGELOG.md).

## Licencia

Código bajo licencia [MIT](LICENSE). Las tipografías conservan sus licencias OFL en `fonts/`.
