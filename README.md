# Granadina, landing

Landing de Granadina: abanicos, bikinis custom y llaveros hechos a mano en Merlo, San Luis.

Una sola página estática. El HTML y el CSS están en `src/index.html`, la lógica en `src/main.ts` (TypeScript strict). El build compila el TS y lo mete inline en `dist/index.html`.

```bash
npm install
npm run typecheck
npm run build   # genera dist/index.html
```

Deploy: Vercel corre `npm run build` y publica `dist/`.
