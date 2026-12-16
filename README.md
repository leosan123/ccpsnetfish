# CCPS NetFish - Site institucional

Site profissional criado com [Astro](https://astro.build/) para a CCPS NetFish.

## Páginas
- `/` - Início
- `/sobre/` - Sobre
- `/servicos/` - Serviços
- `/contato/` - Contato

## Requisitos
- Node.js 18+ (recomendado 20+)
- npm

## Como rodar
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
"# ccpsnetfish" 
"# ccpsnetfish" 
