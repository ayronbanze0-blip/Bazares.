# doI — www (frontend Next.js, estático)

Só frontend. O backend está na pasta `../backend` (Express + Prisma, Render).

```
npm install
cp .env.example .env.local     # NEXT_PUBLIC_API_URL = URL do backend
npm run dev
```

## Cloudflare Pages
Build command: `npm run build` · Output directory: `out` · Variável: `NEXT_PUBLIC_API_URL` (URL do Render).

Os restaurantes de demonstração (`/cardapio?id=burger-casa`) funcionam sem backend.
