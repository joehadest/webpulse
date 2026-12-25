# WebPulse

Site institucional e loja em Next.js 16, React 19, TypeScript e Tailwind. O Supabase gerencia o catálogo e as contas. O Mercado Pago recebe os pagamentos de projetos e assinaturas.

## Desenvolvimento

Use Node.js 22.13+ ou 24+ com npm. Instale com `npm ci` e rode `npm run dev` para acessar [localhost:3000](http://localhost:3000). Sem as variáveis do Supabase, a vitrine usa o catálogo local. Para autenticação, painel e pagamentos, consulte [.env.example](.env.example) e [a configuração da loja](docs/SAAS-SETUP.md).

Execute `npm run lint` e `npm run build` antes de publicar. Use `npm start` para testar o build.

## Página inicial

- `app/page.tsx` organiza as seções. Os estilos próprios ficam em `app/studio.css` e `app/scroll-effects.css`.
- `lib/site-config.ts` centraliza links, horários e indicadores. Os projetos vêm de `lib/projects.ts`, onde `portfolioOrder` define quais aparecem na vitrine e em que ordem.
- A home é estática e se renova a cada 5 minutos (`revalidate` em `app/page.tsx`). Um preço alterado no painel pode levar esse tempo para aparecer nela. A loja e o pagamento leem o valor na hora.
- A home mantém uma cena Three.js com o W original. A câmera segue a rolagem nativa em `components/pulse-timeline.ts` e a tela de carregamento fica em `components/pulse-boot.ts`. Em Serviços, `components/live-order.tsx` mostra um pedido que passa do cardápio à cozinha por dentro do W. O vídeo em `public/hero/frequencia.mp4` só é carregado após o clique. Veja os [arquivos e instruções de reprodução](docs/ARTE-HOME.md).
- A seção de orçamento é `components/quote/quote-funnel.tsx`. Mantenha a âncora `/#contato` para os links da loja e a retomada do formulário após o login.

## Reconstruir o modelo original da marca

O arquivo de produção está em `public/3d/pulse.glb`. Para recriá-lo, rode `scripts/pulse-studio.py` no editor de scripts do Blender 5.2 com NumPy e o exportador glTF disponíveis. O script cria outra cena, exporta as malhas para `pulse-master.glb` na pasta temporária e reativa a cena original. A câmera e as luzes ficam no Blender. Na web, o Three.js controla a câmera e os shaders calculam os reflexos.

Execute `npm run pack:pulse` para soldar vértices, deduplicar e comprimir o GLB com Meshopt. Se o arquivo estiver em outra pasta, use `npm run pack:pulse -- caminho/para/pulse-master.glb`.
