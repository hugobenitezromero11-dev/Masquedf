# Masquedf

App Next.js 16 (Supabase + Stripe + Claude) desplegada en **Cloudflare Workers**
con el adaptador [OpenNext](https://opennext.js.org/cloudflare).

## Desarrollo

```bash
cp .env.example .env.local   # rellena las claves (o déjalas vacías: modo de prueba)
npm run dev                  # http://localhost:3000
npm run check                # lint + tipos + tests + build
```

## Despliegue en Cloudflare (plan Workers Paid, 5 $/mes)

El Worker comprimido ocupa ~4,5 MB, por encima de los 3 MB del plan gratuito:
hace falta **Workers Paid** (Cloudflare → *Workers & Pages* → *Plans*).
Ese plan también da hasta 5 min de CPU por petición (configurado a 60 s en
`wrangler.jsonc`) y sin límite de tiempo esperando a Claude, Supabase o Stripe.

### 1. Conectar el repositorio (Workers Builds)

*Workers & Pages* → *Create* → *Import a repository* → este repo, rama `main`.

- **Build command:** `npx opennextjs-cloudflare build`
- **Deploy command:** `npx opennextjs-cloudflare deploy`
- **Build variables** (se incrustan al compilar, tienen que estar aquí):
  `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  y `NODE_VERSION=22`.

El nombre del Worker tiene que ser `masquedf` (el de `wrangler.jsonc`).

### 2. Secretos del Worker

*Workers → masquedf → Settings → Variables and Secrets* (tipo **Secret**), o
`npx wrangler secret put NOMBRE`:

`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`, `STRIPE_SECRET_KEY`,
`STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ID`, `ADMIN_EMAILS`, `ANALYTICS_SALT`,
`GOOGLE_SITE_VERIFICATION`.

`APP_ENV=production` y `NEXT_PUBLIC_APP_URL` ya van en `wrangler.jsonc`
(`APP_ENV=production` bloquea el modo de prueba).

### 3. Dominio masquedf.es

1. Añade `masquedf.es` a Cloudflare (*Add a domain*) y cambia los DNS en el
   registrador a los que indique Cloudflare.
2. *Workers → masquedf → Settings → Domains & Routes* → *Add custom domain*:
   `masquedf.es` (y `www.masquedf.es` si se usa).
3. **Supabase** → *Authentication → URL Configuration*: Site URL y Redirect
   URLs con `https://masquedf.es` (y la URL `*.workers.dev` para probar antes).
4. **Stripe** → *Webhooks*: el endpoint es `https://masquedf.es/api/stripe/webhook`.
   Si creas uno nuevo, actualiza el secreto `STRIPE_WEBHOOK_SECRET`.
5. Cuando todo funcione en Cloudflare, borra el sitio de Netlify y `netlify.toml`.

### Probar el Worker en local

```bash
cp .dev.vars.example .dev.vars   # y añade las mismas claves que .env.local
npm run preview                  # compila con OpenNext y arranca workerd
```

`npm run deploy` despliega desde tu máquina (`npx wrangler login` antes).
