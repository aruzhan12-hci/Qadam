# Озвучка QADAM

Здесь лежат MP3 по схеме `<ru|kk>/<shop|bus|stories|feedback>/<ключ>.mp3`. Ключи — из `js/narration-manifest.js`.
`index.json` перечисляет готовые файлы. Сайт проигрывает только их, остальные фразы читает голос браузера.

Как создать файлы: раздел «Озвучка» в корневом README.md (`node scripts/generate-narration.mjs`).
