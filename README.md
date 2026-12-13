# ROK
Guía F2P para ROK

# ⚔️ RoK · Biblia y Centro de Mando

Web estática (HTML + CSS + JS vanilla) para Rise of Kingdoms, orientada a F2P / low spender: guía de Ayuntamiento CH 1-25, checklist diario, comandantes y talentos, parejas de marchas, eventos, calculadoras (RSS, aceleradores, gemas/VIP), glosario y chat con análisis de capturas.

## Novedades
- Guía de Ayuntamiento CH2-CH25 con datos reales de una guía de alianza (falta CH13).
- Comandantes verificados con guías web, nodos de talento concretos y botones para copiar enlace/resumen.
- Búsqueda global (Ctrl+K), cuentas atrás de eventos y planificador de aceleradores.
- El chat local entiende nombres de comandantes; el modo IA puede recibir tu CH y favoritos (opcional).
- Tema claro/oscuro.

## Uso
Abre `index.html` o publícalo en GitHub Pages (Settings → Pages → Deploy from a branch → `main` / root).

## Chat con IA (opcional)
En "Preguntas & Capturas → Configuración de API" puedes pegar tu API Key de Gemini. Se guarda solo en el `localStorage` de tu navegador; nunca está en el código.

## Ampliar datos
Edita los arrays de `app.js`: `DATA.commanders`, `DATA.pairings`, `DATA.events`, `DATA.glossary`, `DATA.kb`.
Los datos con etiqueta "verificar" no se pudieron contrastar: revísalos en el juego.
