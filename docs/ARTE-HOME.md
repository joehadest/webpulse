# Direção e movimento da WebPulse

## Estudo no Blender

Rode `blender -b --factory-startup -noaudio -P scripts/pulse-camera.py -- /tmp/pulse-frames`. O script usa a mesma silhueta, os mesmos materiais e as 13 peças de `scripts/pulse-studio.py`. Gera oito vistas em Cycles e uma cópia de trabalho em `WebPulse-Camera.blend`. As prévias de cinco amostras servem para estudar enquadramento, passagem entre camadas e luz. A cena publicada usa o GLB original, sem reexportação.

## Movimento na página

- `PulseScene` mantém um canvas fixo, carrega o renderizador sob demanda e suspende o desenho com uma janela de diálogo aberta, a aba em segundo plano ou a cena fora de vista.
- `makeTimeline` associa as tomadas às medidas da página. O centro de cada seção, a borda da tela do projeto e o espaço disponível acima da assinatura definem os enquadramentos. A posição da rolagem nativa controla o avanço nos dois sentidos.
- A projeção usa a largura original de 6,624 unidades do modelo. A diagonal externa percorre 52 por 114 unidades no desenho da marca. Na entrada do portfólio, o eixo horizontal acompanha essa diagonal e o centro de LightA encontra o topo do elemento `[data-screen]`.
- A montagem prende os grupos de trás para a frente. Com as quatro etapas concluídas, cada malha volta à sua profundidade original. Os pulsos usam as coordenadas locais do material.
- O passe de composição resolve o reflexo no piso, a luz do núcleo e o desfoque de movimento no mesmo contexto WebGL. A resolução se adapta ao tamanho da tela e ao tempo dos quadros.
- Na abertura, o W ocupa o centro da tela. A primeira rolagem separa as camadas do modelo e abre espaço para os serviços. A seta leva a `#servicos` e o controle de pausa fica no canto inferior direito.
- Movimento reduzido, economia de dados ou falha no WebGL usam vistas estáticas. O filme fica em “Sobre a WebPulse” e o orçamento continua acessível pelo menu e pela âncora `#contato`.

## Vídeo sob demanda

A versão web do filme Frequência usa a montagem horizontal com trilha instrumental. O projeto original fica em `promo/`, fora do Git. Para gerar outra versão, use o master de campanha na raiz do repositório com o comando abaixo.

```sh
ffmpeg -i promo/Frequencia/export/WebPulse-Frequencia-4K.mp4 \
  -vf 'fps=30,scale=1280:720:flags=lanczos' -c:v libx264 -crf 21 -preset fast \
  -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k public/hero/frequencia.mp4
```
