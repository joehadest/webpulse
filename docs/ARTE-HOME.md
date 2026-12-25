# Direção e movimento da WebPulse

## Estudo no Blender

Rode `blender -b --factory-startup -noaudio -P scripts/pulse-camera.py -- /tmp/pulse-frames`. O script usa a mesma silhueta, os mesmos materiais e as 13 peças de `scripts/pulse-studio.py`. Gera oito vistas em Cycles e uma cópia de trabalho em `WebPulse-Camera.blend`. As prévias de cinco amostras servem para estudar enquadramento, passagem entre camadas e luz. A cena publicada usa o GLB original, sem reexportação.

## Tela de carregamento

- `BootScript` roda antes da primeira pintura e marca `data-boot="loading"` no `<main>`. O contorno do W se desenha conforme o progresso real: código, modelo, shaders e primeiro quadro.
- O contorno usa a mesma silhueta e a mesma câmera do modelo (`opening`, em `components/pulse-timeline.ts`). Ao mudar o enquadramento da abertura, os dois mudam juntos. Quando a cena fica pronta, uma frente de luz passa e deixa o metal no lugar das linhas.
- A tela nunca prende o visitante. Ela abre com “Pular”, Esc ou rolagem, e sozinha depois de 9 segundos, com a imagem estática. Não aparece em links diretos para uma seção, com movimento reduzido ou economia de dados.
- As regras ficam em `components/pulse-boot.ts` e os estilos em `app/boot.css`.

## Movimento na página

- `PulseScene` mantém um canvas fixo, adianta o carregamento do renderizador e suspende o desenho com uma janela de diálogo aberta, a aba em segundo plano ou a cena fora de vista.
- `makeTimeline` associa as tomadas às medidas da página. O centro de cada seção, a borda da tela do projeto e o espaço disponível acima da assinatura definem os enquadramentos. A posição da rolagem nativa controla o avanço nos dois sentidos.
- A projeção usa a largura original de 6,624 unidades do modelo. A diagonal externa percorre 52 por 114 unidades no desenho da marca. Na entrada do portfólio, o eixo horizontal acompanha essa diagonal e o centro de LightA encontra o topo do elemento `[data-screen]`.
- A montagem prende os grupos de trás para a frente. Com as quatro etapas concluídas, cada malha volta à sua profundidade original. Os pulsos usam as coordenadas locais do material.
- O passe de composição resolve o reflexo no piso, a luz do núcleo e o desfoque de movimento no mesmo contexto WebGL. A resolução se adapta ao tamanho da tela e ao tempo dos quadros.
- Em Planos, Dúvidas e Orçamento, o W volta a ser um desenho em linhas de luz (`draft: 1` na tomada, geometria em `components/pulse-sketch.ts`). No rodapé, ele vira metal de novo.
- Na abertura, no pedido ao vivo e no rodapé, o visitante gira o W com o mouse ou o dedo. Um toque dispara um pulso de luz. No celular, o gesto vertical continua rolando a página.
- Na abertura, o W ocupa o centro da tela. A primeira rolagem separa as camadas do modelo, que se fecham de novo entre o cardápio e a cozinha do pedido ao vivo. A seta leva a `#servicos` e o controle de pausa fica no canto inferior direito.
- Movimento reduzido, economia de dados ou falha no WebGL usam vistas estáticas. O filme fica em “Sobre a WebPulse” e o orçamento continua acessível pelo menu e pela âncora `#contato`.

## Pedido ao vivo

A seção Serviços é um pedido que funciona. O visitante escolhe itens no cardápio e envia. A luz sai do celular, atravessa o W e chega à cozinha, e o caixa e o estoque mudam na hora. O botão “Pronto” manda a luz de volta para avisar o cliente. Quem só rola a página vê um pedido de exemplo, uma única vez.

- `components/live-order.tsx` guarda o pedido e o tempo de cada etapa. O desenho fica em `components/live-order.module.css`. Itens e preços vêm de `lib/cardapio.ts`, o mesmo arquivo do modelo `/modelos/cardapio`.
- `makeTimeline` mede `[data-order-core]`, encaixa o W ali e escreve na cena, conforme a rolagem: `--in` (os aparelhos chegam), `--ask` (a pergunta aparece), `--near` (os fios se ligam ao W) e `--out` (tudo sai). O atributo `data-docked` avisa que o W chegou, e o exemplo começa. O `data-away` avisa que os aparelhos estão fora de cena, e eles deixam de receber toque.
- Quando a luz chega ao W, a cena dispara o evento `webpulse:pulse` com a direção: `1` para a cozinha, `-1` para o celular. `PulseScene` recebe o evento e passa o pulso pelo metal.
- A tela só para durante o pedido quando ela cabe na altura: janelas de 590 px ou mais e, em telas de toque, aparelhos de 780 px ou mais. Nas menores, sem o 3D ou com movimento reduzido, a cena rola com a página e o pedido funciona do mesmo jeito.

## Vídeo de um projeto na vitrine

Marque a primeira tela com `film: true` em `lib/projects.ts` e salve os arquivos em `public/projects/showcase/`:

| Arquivo | Conteúdo |
| --- | --- |
| `<scene>-0.webm` e `<scene>-0.mp4` | O vídeo, em 16:9 e com som |
| `<scene>-0.webp` | O quadro aos 2 segundos do vídeo, em 1600 × 900 |
| `<scene>-1.webp`, `<scene>-2.webp`… | As outras telas, que aparecem na galeria |
| `<scene>-thumb.webp` | A miniatura |

Na vitrine, o vídeo toca sem som e em repetição. Ele começa aos 2 segundos, em cima da imagem parada, por isso os dois precisam mostrar o mesmo quadro (`STILL`, em `components/ui/project-film.tsx`). O clique abre o vídeo grande, com som e controles. Nada é baixado antes de a vitrine aparecer na tela, e a repetição obedece ao botão de pausa, ao movimento reduzido e à economia de dados.

O vídeo do JJ Tattoo saiu de `promo/divulgacao-horizontal.mp4`, que fica fora do Git. O `-force_key_frames 2` cria um ponto de partida exato aos 2 segundos, e as opções de cor fazem o vídeo e a imagem baterem.

```sh
cor="-color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv"

ffmpeg -i promo/divulgacao-horizontal.mp4 $cor \
  -vf "fps=30,scale=1600:900:flags=lanczos,format=yuv420p10le" \
  -c:v libsvtav1 -preset 3 -crf 43 -g 240 -force_key_frames 2 \
  -c:a libopus -b:a 96k -cues_to_front 1 -map_metadata -1 \
  public/projects/showcase/jj-0.webm

ffmpeg -i promo/divulgacao-horizontal.mp4 $cor \
  -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" \
  -c:v libx264 -preset veryslow -crf 26 -profile:v high -g 240 -force_key_frames 2 \
  -x264-params "aq-mode=3:aq-strength=0.9" \
  -c:a aac -b:a 128k -movflags +faststart -map_metadata -1 \
  public/projects/showcase/jj-0.mp4

ffmpeg -ss 2 -i promo/divulgacao-horizontal.mp4 -frames:v 1 \
  -vf "scale=1600:900:flags=lanczos:in_color_matrix=bt709:in_range=tv,format=rgb24" parada.png
node -e "require('sharp')('parada.png').webp({ quality: 84, effort: 6 }).toFile('public/projects/showcase/jj-0.webp')"
```

## Primeira rolagem sem travar

Na primeira visita, o Chrome compila um programa da placa de vídeo para cada tipo novo de desenho, e a tela para enquanto isso. No Windows, cada um leva de 20 a 190 ms. Na home, estas regras evitam os programas mais caros:

- Um degradê tem no máximo 4 cores. As pontas em 0% e 100% entram na conta, porque o navegador as acrescenta quando faltam. Não use `color-mix()` dentro dele.
- A transparência vai na cor do degradê. `opacity` sobre um degradê ou uma foto pede outro programa, a menos que o elemento tenha uma camada própria (`will-change: opacity`).
- Na vitrine, a moldura cobre os cantos das fotos e do vídeo (`.panel::before`), em vez de recortá-los.
- O menu completo é desenhado uma vez, invisível, durante a tela de carregamento. Assim ele já está pronto na primeira rolagem.

Para procurar um caso novo, abra um perfil novo do Chrome, grave a rolagem em `chrome://tracing` com a categoria `gpu.dawn` e veja os eventos `CreatePipelineAsyncEvent`.

## Vídeo sob demanda

A versão web do filme Frequência usa a montagem horizontal com trilha instrumental. O projeto original fica em `promo/`, fora do Git. Para gerar outra versão, use o master de campanha na raiz do repositório com o comando abaixo.

```sh
ffmpeg -i promo/Frequencia/export/WebPulse-Frequencia-4K.mp4 \
  -vf 'fps=30,scale=1280:720:flags=lanczos' -c:v libx264 -crf 21 -preset fast \
  -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k public/hero/frequencia.mp4
```
