# CCPS NetFish - Site institucional

Site profissional criado com [Astro](https://astro.build/) para a CCPS NetFish.

## Páginas
- `/` - Início
- `/sobre/` - Sobre
- `/servicos/` - Serviços
- `/contato/` - Contato
- `404.html` - Página não encontrada

## Requisitos
- Node.js 22.23.4+ (exigido pelo Astro 7)
- npm

## Como rodar localmente
```bash
npm install
npm run dev
```

## Build de produção
```bash
npm run build
npm run preview
```

## SEO e estrutura
- Metatags completas (title, description, canonical, Open Graph, Twitter)
- Schema.org (Organization, WebSite, WebPage + LocalBusiness/Service/ContactPage/AboutPage por página)
- `sitemap-index.xml` gerado automaticamente via `@astrojs/sitemap`
- `public/robots.txt` configurado
- URLs limpas (formato de diretório)

## Personalização (importante)
Edite `src/data/site.ts` para atualizar os dados reais:
- domínio (`url`)
- e-mail e telefone/WhatsApp
- endereço
- redes sociais
- textos padrão de SEO

Substitua também as imagens em `public/images/` por fotos reais da operação/produtos para um resultado mais autêntico.

## Observação sobre o formulário
O formulário da página de contato usa `mailto:` (abre o cliente de e-mail com a mensagem pronta), funcionando sem backend. Para envio direto no site, integre um serviço como Formspree, Netlify Forms ou um endpoint próprio.

---

## Deploy em produção (GCP + EasyPanel + Docker + GitHub Actions)

Arquitetura:

```
push na main
  └─ GitHub Actions (.github/workflows/deploy.yml)
       ├─ build multi-stage (node:22-alpine → nginx:stable-alpine)
       ├─ push da imagem → ghcr.io/leosan123/ccpsnetfish:latest (+ :<sha>)
       └─ POST na Deployment Trigger URL do EasyPanel
            └─ EasyPanel puxa a imagem do GHCR e recria o container
```

A VM do GCP roda o **EasyPanel** (Traefik nas portas 80/443), que cuida do HTTPS automático via Let's Encrypt — não é necessário Caddy nem certbot.

### Arquivos de container
- `Dockerfile` — build multi-stage: compila o Astro e serve `dist/` com nginx na porta 80.
- `nginx.conf` — URLs em diretório (`try_files`), 404, cache de `/_astro/` (`immutable`), gzip e headers de segurança.
- `.dockerignore` — mantém o contexto de build enxuto.

Teste local da imagem:
```bash
docker build -t ccpsnetfish .
docker run --rm -p 8080:80 ccpsnetfish
# acesse http://localhost:8080
```

### Configuração única no EasyPanel
1. Crie um projeto (ex.: `ccpsnetfish`) e um serviço do tipo **App**.
2. **Source → Docker Image**: `ghcr.io/leosan123/ccpsnetfish:latest`.
   - Se o pacote no GHCR estiver **privado**: cadastre a credencial do registry com seu usuário GitHub e um **PAT com `read:packages`**.
   - Se o pacote estiver **público** (Package settings → Change visibility): não precisa de credencial.
3. **Porta do container**: `80`.
4. **Domains**: adicione `34-169-203-26.sslip.io` com target port `80` (HTTPS emitido automaticamente pelo Traefik).
5. Abra a aba **Deployments** do serviço e copie a **Deployment Trigger URL** (contém um token secreto).
6. Faça o primeiro **Deploy** manual (a imagem passa a existir após o primeiro push no GHCR).

### Configuração única no GitHub
- Settings → Secrets and variables → Actions → novo secret:
  - `EASYPANEL_DEPLOY_URL` = Deployment Trigger URL copiada do EasyPanel.
- O `GITHUB_TOKEN` do próprio workflow é usado para publicar no GHCR (permissões já declaradas em `deploy.yml`).

### Pré-requisitos na VM / GCP
- Firewall da VPC liberando `tcp:80` e `tcp:443` (já configurado).
- O pacote `ghcr.io/leosan123/ccpsnetfish` precisa existir no GHCR (criado no primeiro push do workflow).

### Deploy
Basta fazer `push` na branch `main` (ou rodar o workflow manualmente em Actions → Build and Deploy → Run workflow).

### Fallback: painel acessível apenas via SSH
A Deployment Trigger URL usa o domínio configurado do painel. Se o EasyPanel não estiver publicamente acessível pela internet (acesso só por túnel SSH em `localhost:3000`), troque o passo final do workflow por um deploy via SSH na VM — por exemplo, com `appleboy/ssh-action` guardando chave/usuário/host em secrets e executando o `curl` da trigger a partir da própria VM (via Traefik interno ou `localhost:3000`).

### Observação sobre domínio real
`astro.config.mjs` e `src/data/site.ts` usam `https://www.ccpsnetfish.com` apenas para canonical/sitemap. O acesso via `sslip.io` funciona normalmente; ao apontar o domínio real para a VM, basta atualizar o domínio no EasyPanel e, se necessário, `site`/`site.ts`.

### Cloudflare Workers (opcional)
O `wrangler.jsonc` foi mantido e continua permitindo deploy alternativo via Cloudflare, se desejado.
