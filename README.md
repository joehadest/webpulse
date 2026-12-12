# WebPulse

Site institucional e loja em Next.js 16, React 19, TypeScript e Tailwind. O Supabase gerencia o catálogo e as contas. O Mercado Pago recebe os pagamentos de projetos e assinaturas.

## Desenvolvimento

Use Node.js 22.13+ ou 24+ com npm. Instale com `npm ci` e rode `npm run dev` para acessar [localhost:3000](http://localhost:3000). Sem as variáveis do Supabase, a vitrine usa o catálogo local. Para autenticação, painel e pagamentos, consulte [.env.example](.env.example) e [a configuração da loja](docs/SAAS-SETUP.md).

Execute `npm run lint` e `npm run build` antes de publicar. Use `npm start` para testar o build.

## Página inicial

- `app/page.tsx` organiza as seções. Os estilos próprios ficam em `app/studio.css`.
- `lib/site-config.ts` centraliza links, horários e indicadores. Os projetos vêm de `lib/projects.ts`.
- `components/pulse-scene.tsx` observa os elementos com `data-pose` e posiciona uma única cena durante a rolagem. As poses de câmera e a separação das camadas ficam em `components/pulse-renderer.ts`. Os shaders e os fios de luz ficam em `components/pulse-material.ts` e `components/pulse-field.ts`.
- O pôster transparente `public/3d/pulse.webp` vem do primeiro enquadramento da cena. Ele aparece durante o carregamento, com movimento reduzido ou economia de dados, quando o visitante pausa a cena ou se o WebGL 2 estiver indisponível.

## Reconstruir o modelo

O arquivo de produção está em `public/3d/pulse.glb`. Para recriá-lo, rode `scripts/pulse-studio.py` no editor de scripts do Blender 5.2 com NumPy e o exportador glTF disponíveis. O script cria outra cena, exporta as malhas para `pulse-master.glb` na pasta temporária e reativa a cena original. A câmera e as luzes ficam no Blender. Na web, o Three.js controla a câmera e os shaders calculam os reflexos.

Execute `npm run pack:pulse` para soldar vértices, deduplicar e comprimir o GLB com Meshopt. Se o arquivo estiver em outra pasta, use `npm run pack:pulse -- caminho/para/pulse-master.glb`.
