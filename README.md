# E-commerce base

Next.js 15 + Prisma + Tailwind. Loja + painel admin, adaptável a qualquer nicho.

## Rodar
```bash
npm install
npm run setup     # cria o banco e popula com dados de exemplo
npm run dev       # http://localhost:3000  |  admin: /admin
```
Login do admin: `ADMIN_EMAIL` / `ADMIN_PASSWORD` no `.env`.

## Adaptar ao nicho
- `store.config.ts`: nome, cores, banner, frete, formas de pagamento, atributos do produto
- `prisma/seed.ts`: categorias e produtos iniciais

## Produção
- Banco: troque `provider` para `postgresql` em `prisma/schema.prisma` e ajuste o `DATABASE_URL`
- Pagamento: implemente `lib/payment.ts` e `app/api/webhooks/payment/route.ts`
- Troque todas as senhas e segredos do `.env`
