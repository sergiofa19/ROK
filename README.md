# ROK
Guía F2P para ROK

# ⚔️ RoK · Biblia y Centro de Mando

Web estática (HTML + CSS + JS vanilla) para Rise of Kingdoms, orientada a F2P / low spender: guía de Ayuntamiento CH 1-25, checklist diario, comandantes y talentos, parejas de marchas, eventos, calculadoras (RSS, aceleradores, gemas/VIP), glosario y chat con análisis de capturas.

## Uso
Abre `index.html` o publícalo en GitHub Pages (Settings → Pages → Deploy from a branch → `main` / root).

## Chat con IA (opcional)
En "Preguntas & Capturas → Configuración de API" puedes pegar tu API Key de Gemini. Se guarda solo en el `localStorage` de tu navegador; nunca está en el código.

## Ampliar datos
Edita los arrays de `app.js`: `DATA.commanders`, `DATA.pairings`, `DATA.events`, `DATA.glossary`, `DATA.kb`.
Los datos con etiqueta "verificar" no se pudieron contrastar: revísalos en el juego.
