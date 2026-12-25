# Identidade visual da WebPulse

A [prancha no Figma](https://www.figma.com/design/n5ESsGdEbte9GLdwz1WuB6?node-id=3-2) reúne as assinaturas, a paleta e os testes de redução. A forma de referência é o W do hero. A ponta mais alta fica à direita. Mantenha a inclinação, as proporções e o espaço livre da prancheta original.

## Qual arquivo usar

| Aplicação | Arquivo |
| --- | --- |
| Interface sobre fundo escuro | `public/logo/pulse-titanium.svg` via `WebPulseLogo` |
| Símbolo com transparência em 1024 px | `public/logo/pulse-titanium.png` |
| Impressão em uma cor e aplicações pequenas | `public/logo/pulse-solid.svg` |
| Assinatura sobre fundo escuro | `public/logo/pulse-wordmark-dark.svg` |
| Assinatura sobre fundo claro | `public/logo/pulse-wordmark-light.svg` |
| Perfil social com recorte circular | `public/logo/pulse-social.png`, 1080 px |
| Compartilhamento de links | `app/opengraph-image.jpg` e `app/twitter-image.jpg`, 1200 × 630 px |

A assinatura é composta em Manrope 800, com espaçamento de −0,055 em. Os arquivos horizontais contêm as letras em curvas. No site, conserve o texto ao lado do símbolo e passe `decorative` ao componente quando o link já tiver um nome acessível.

## Ícones

O navegador recebe o SVG adaptável ao tema, o PNG de 96 px e o ICO com quadros de 16, 32 e 48 px. O iOS recebe o PNG opaco de 180 px. O Safari usa ainda o vetor monocromático `pulse-mask.svg` para abas fixadas.

No manifesto, os arquivos `pulse-192.png` e `pulse-512.png` atendem ao uso convencional. As versões `pulse-maskable-*.png` têm margem maior. Preserve todo o W dentro de um círculo central de raio igual a 40% do lado do ícone.

## Atualização

Execute `npm run brand` na raiz do repositório. O gerador projeta o contorno de `scripts/pulse-studio.py` na pose da marca, definida no próprio `scripts/brand.mjs`, e exporta os vetores, ícones, assinaturas e avatar. As imagens de produtos renderizadas no Blender e as capturas do hero e das demonstrações são independentes. Atualize-as quando mudar a geometria.

Os ícones em `app/` usam URLs com hash geradas pelo Next.js. Mantenha o link do ícone de aba fixada separado da configuração de ícones para preservar os arquivos automáticos. Ao alterar os PNGs públicos de instalação, atualize as URLs em `app/manifest.json` para renovar o cache.
