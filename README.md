# ROK
Guía F2P para ROK

# ⚔️ RoK · Biblia y Centro de Mando

Web estática (HTML + CSS + JS vanilla) para Rise of Kingdoms, orientada a F2P / low spender: guía de Ayuntamiento CH 1-25, checklist diario, comandantes y talentos, parejas de marchas, eventos, calculadoras (RSS, aceleradores, gemas/VIP), glosario y chat con análisis de capturas.

## Novedades
- **Fichas de comandante con pestañas** (Resumen, Talentos, Equipo, Parejas y formación) y selector **«¿Para qué lo quieres?»** (campo abierto, rally, guarnición, bárbaros, marcha rápida, recolección). Cambia las builds, los accesorios y las parejas. La lista también se filtra por uso.
- **Equipo por tipo de tropa y por uso**: camino de equipo por etapas, bonos de set y accesorios recomendados para cada uso. Builds, formación y compañeros concretos para Zhuge Liang, Escipión Prime, Juana de Arco Prime y Bjorn.
- **Mi cuenta**: marca tus comandantes, nivel, estrellas y habilidades; la barra de progreso compara con el orden recomendado de cada ficha.
- **Tabla VIP real** (VIP 1-18, puntos acumulados) con lo que da cada meta clave.
- **Eventos con fuentes**: MTG, Rueda, MGE, Karuak, Arca, Ceroli e Ian; KvK queda marcado como "sin fuente contrastada".
- **Guía de cada árbol de talentos** en la ficha del comandante (fuente AllClash).
- **Calculadora de entrenamiento de tropas**: tú pones el coste por tropa y compara con tus recursos y aceleradores.
- **Fuentes alojadas en el repo** (carpeta `fonts/`, licencias OFL incluidas): ya no depende de Google Fonts.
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
