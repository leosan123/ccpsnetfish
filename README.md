# CCPS NetFish — Site institucional

Site profissional criado com [Astro](https://astro.build/) para a CCPS NetFish.

**Site publicado:** https://ccpsnetfish.8.229.33.187.nip.io/

## Páginas

- `/` — Início
- `/sobre/` — Sobre
- `/servicos/` — Serviços
- `/contato/` — Contato
- `404.html` — Página não encontrada

## Requisitos (desenvolvimento local)

- Node.js 22+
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

A URL pública usada em canonical, Open Graph, Schema.org, sitemap e `robots.txt` vem de:

- `astro.config.mjs` → `site`
- `src/data/site.ts` → `url`
- `public/robots.txt` → linha `Sitemap`

Ao mudar o endereço público do site, atualize os três arquivos e faça novo deploy.

## Personalização

Edite `src/data/site.ts` para atualizar os dados reais:

- e-mail e telefone/WhatsApp
- endereço
- redes sociais
- textos padrão de SEO

Substitua também as imagens em `public/images/` por fotos reais da operação/produtos.

### Observação sobre o formulário

O formulário da página de contato usa `mailto:` (abre o cliente de e-mail com a mensagem pronta), funcionando sem backend. Para envio direto no site, integre um serviço como Formspree, Netlify Forms ou um endpoint próprio.

---

## Arquitetura de publicação

```
máquina local → GitHub (main)
                  │
                  ▼
        EasyPanel (servidor da VM)
          serviço Compose "nginx"
            build Dockerfile: node:22-alpine → nginx:stable-alpine
                  │
                  ▼
        Traefik do EasyPanel (HTTPS / Let's Encrypt)
                  │
                  ▼
https://ccpsnetfish.8.229.33.187.nip.io/
```

- O build do Astro acontece **dentro do Docker**, no servidor, a partir do código do GitHub.
- O **Traefik** do EasyPanel já ocupa as portas 80 e 443 e cuida do roteamento e do certificado HTTPS automático.
- A Cloudflare/Worker não faz parte deste fluxo no momento; o `wrangler.jsonc` foi mantido apenas como alternativa futura.

### Arquivos de container

- `Dockerfile` — build multi-stage: compila o Astro com Node 22 e serve `dist/` com Nginx na porta 80.
- `nginx.conf` — URLs em diretório (`try_files`), página 404 personalizada, cache de `/_astro/`, gzip e headers de segurança.
- `.dockerignore` — mantém o contexto de build enxuto.
- `docker-compose.yml` — definição do serviço usada pelo EasyPanel (Compose).

### `docker-compose.yml`

```yaml
services:
  nginx:
    build:
      context: ./code
      dockerfile: Dockerfile
    restart: unless-stopped
    expose:
      - "80"
    networks:
      - easypanel

networks:
  easypanel:
    external: true
```

Dois detalhes importantes:

- `context: ./code` — o EasyPanel executa o Compose a partir da pasta do projeto e clona o repositório na subpasta `code/`; sem isso o Docker não encontra o `Dockerfile`.
- `networks: easypanel` — o Traefik do EasyPanel está nessa rede externa; sem ela o domínio responde `502 Bad Gateway`.

## Passo a passo no EasyPanel (configuração única)

1. No projeto `ccps`, crie um serviço do tipo **Compose** chamado `site`.
2. Em **Source**, escolha a origem Git:
   - Repositório: `https://github.com/leosan123/ccpsnetfish.git`
   - Branch: `main`
   - Build Path: `/`
   - Docker Compose File: `docker-compose.yml`
3. Na aba do Compose, use o YAML mostrado acima.
4. Faça o **Deploy** e acompanhe o log até a mensagem `Success` e o container ficar `healthy`.
5. Na aba **Domains**, adicione:
   - Host: `ccpsnetfish.8.229.33.187.nip.io`
   - Caminho: `/`
   - HTTPS: ligado (certificado Let's Encrypt)
   - Destino: `HTTP`, porta `80`, caminho `/`
   - Serviço Compose: `nginx`
6. Salve. O Traefik aplica a rota e emite o certificado em alguns segundos; não é necessário novo Deploy só por causa do domínio.

## Deploy contínuo

- Cada `push` na branch `main` atualiza o código que o EasyPanel sincroniza.
- O EasyPanel reconstrói a imagem (`docker compose up --build -d`) ao executar o **Deploy** do serviço.
- O agendamento desse deploy pode ser feito pelo botão **Deploy** no painel ou pelo gatilho de deploy configurado em **Deployments** e acionado pelo GitHub Actions.
- O workflow em `.github/workflows/deploy.yml` publica também uma imagem no GitHub Container Registry; quando o build é feito pelo Compose no EasyPanel, essa imagem não é usada pelo serviço e o workflow pode ser simplificado para apenas acionar o deploy.

## IP dinâmico e o domínio nip.io

O endereço `ccpsnetfish.8.229.33.187.nip.io` usa o serviço público `nip.io`, que **extrai o IP do próprio nome do host**. Se o IP externo da VM mudar (por exemplo, ao parar e iniciar a instância com IP efêmero), o hostname atual deixa de resolver para o servidor e é preciso usar um novo hostname com o novo IP.

Opções recomendadas:

1. **Reservar o IP externo como estático no Google Cloud** (Compute Engine → VPC network → IP addresses → promover o IP para estático). É a solução mais simples: mantém o endereço nip.io atual válido indefinidamente.
2. **Usar um hostname fixo com atualização automática de DNS** (por exemplo, DuckDNS ou similar): o endereço público não muda; um agendador no servidor atualiza o registro DNS quando o IP muda. As credenciais do provedor de DNS devem ficar somente na configuração do servidor, nunca no repositório.
3. **Continuar com nip.io e trocar manualmente quando o IP mudar**, seguindo o roteiro abaixo.

### Roteiro em caso de mudança de IP no nip.io

1. Descubra o novo IP externo da VM.
2. No EasyPanel, edite o domínio do serviço `site` substituindo o IP no host (`ccpsnetfish.<novo-ip>.nip.io`) e salve para emitir novo certificado.
3. Atualize `astro.config.mjs`, `src/data/site.ts` e `public/robots.txt` com a nova URL.
4. Faça commit, push e Deploy no EasyPanel.
5. Valide as páginas e o certificado na nova URL.

## Validação

Com o site publicado, os testes abaixo devem retornar:

| URL | Esperado |
| --- | --- |
| `/` | 200 |
| `/sobre/` | 200 |
| `/servicos/` | 200 |
| `/contato/` | 200 |
| `/sitemap-index.xml` | 200 |
| `/robots.txt` | 200 |
| rota inexistente | 404 com a página personalizada |

```bash
curl.exe -I https://ccpsnetfish.8.229.33.187.nip.io/
curl.exe -I https://ccpsnetfish.8.229.33.187.nip.io/sobre/
curl.exe -I https://ccpsnetfish.8.229.33.187.nip.io/servicos/
curl.exe -I https://ccpsnetfish.8.229.33.187.nip.io/contato/
```

No navegador, confirme o cadeado/certificado válido e a página 404 em uma URL inexistente.

## Solução de problemas

- **`No start command could be found` (Nixpacks)** — o serviço estava configurado com builder Nixpacks. Use o serviço Compose com build por Dockerfile, que compila o Astro e serve com Nginx.
- **`open Dockerfile: no such file or directory`** — o contexto do build está incorreto. Use `context: ./code` no Compose.
- **`502 Bad Gateway` no domínio** — o container não está na rede `easypanel`. Inclua `networks: [easypanel]` no serviço e rede externa `easypanel` no Compose e faça Deploy.
- **404 do Traefik ou certificado inválido** — domínio não salvo no serviço ou HTTPS/resolver Let's Encrypt não configurado na aba Domains.
- **Conteúdo antigo após o push** — o Deploy precisa ser executado no EasyPanel após a sincronização do repositório.

## Manutenção

- Atualização de conteúdo: editar arquivos, commit/push na `main` e Deploy no EasyPanel.
- Logs de build e execução: abrir o serviço `site` no EasyPanel e consultar as abas de deploy/logs.
- Nunca versionar credenciais, segredos ou arquivos de ambiente; mantenha-os apenas nas configurações do painel/servidor.
- O painel do EasyPanel deve ser acessado de forma restrita; não exponha credenciais ou configurações sensíveis.
- O formulário de contato continua baseado em `mailto:`; para envio direto será necessário integrar um backend ou serviço de formulários.
