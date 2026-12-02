# Worm Apple V8 — PWA / Online

Projeto independente inspirado em Apple Worm. 80 fases, 53 skins, economia, 10 conquistas, desafios diário e semanal, login e cadastro separados, dashboard, ranking global e comunidade. API Node.js com SQLite para testes locais e PostgreSQL para publicação na Vercel. Não é o jogo oficial.

## V8: identidade visual e área de jogo

- Logo Worm / Apple em duas linhas, com maçã no lugar do o e outra maçã lateral (SVG inline, sem dependências).
- Menu centralizado com Jogar, Fases, Loja, Conquistas, Config, Desafios, Leaderboard, Dashboard, Comunidade e Conta.
- Área de jogo ampliada, bordas discretas, proporção do tabuleiro preservada e botão opcional de tela cheia somente durante partidas, quando suportado.
- Layout responsivo para desktop, retrato e paisagem mobile, com controles por toque e deslize herdados da V7.
- Cache PWA atualizado para v8.0.0. Se a versão anterior estiver instalada, abra com internet e use o botão Atualizar quando aparecer.
- Nenhuma alteração no esquema do banco de dados. Mantenha a DATABASE_URL para preservar dados online existentes.

## PWA: instalação e funcionamento offline

A V8 preserva a API, as 80 fases, as 53 skins e o esquema de dados da V6. Se já publicou a V6, mantenha o mesmo projeto Vercel e a mesma `DATABASE_URL` para preservar as contas existentes. Não apague o banco nem execute comandos de reset.

- Publique via HTTPS na Vercel. O service worker também funciona em `http://localhost:3333` para desenvolvimento; abrir o HTML por `file://` não instala a PWA.
- Abra o site ao menos uma vez com internet e aguarde o indicador de offline disponível. O navegador mantém o cache do código do jogo, as 80 fases e os ícones; pode remover esse cache conforme sua política de armazenamento.
- Android (Chrome): toque em **Instalar**, quando disponível, ou no menu do navegador em **Instalar aplicativo / Adicionar à tela inicial**.
- iPhone (Safari): toque em Compartilhar > Adicionar à Tela de Início > Adicionar. Se aparecer a opção Abrir como App da Web, deixe-a habilitada.
- No menu, **Treino offline** abre todas as fases sem conta, com skin clássica e recordes locais. Não há moedas, ranking, compras ou sincronização de resultados do treino. O progresso local usa uma chave de localStorage separada e não altera os dados da sessão online.
- **Voltar ao online** abre o modo normal. Login, cadastro, skins, moedas, comunidade, dashboard e desafios competitivos exigem internet. A sessão online continua usando sessionStorage; pode ser necessário entrar novamente ao abrir o aplicativo instalado.
- A PWA não cacheia respostas da API, tokens ou dados privados. O cache contém somente arquivos estáticos. O botão Atualizar aparece quando uma nova versão do service worker está aguardando ativação. Ao publicar alterações nos arquivos estáticos, altere o nome da constante CACHE em `docs/sw.js`, para invalidar a versão anterior.
- Para testar: carregue o site publicado com internet, confirme que o service worker está ativo, desligue a rede, recarregue, entre no treino e termine uma fase. Religue a rede, volte ao online e confira que o treino não alterou as moedas ou o ranking. Teste também a instalação em Android e iOS reais.

Validação desta entrega: quatro testes automatizados passaram (API, comunidade, skins e lógica de cache com ambiente simulado). Em Chromium com viewport mobile de 390 x 844, armazenamento simulado e rede indisponível simulada, o treino concluiu a fase 1 por toque e salvou três estrelas isoladamente da sessão online. A navegação HTTP direta foi bloqueada pelo ambiente; a instalação do service worker em navegador real, a instalação no telefone e o deploy PostgreSQL/Vercel ainda precisam ser verificados.

## 1. Teste primeiro no seu computador

1. Instale Node.js 22 e Git: https://nodejs.org/ e https://git-scm.com/.
2. Extraia o ZIP e abra a pasta que contém `package.json` no VS Code.
3. No terminal, execute:

```sh
node -v
npm start
```

4. Abra http://localhost:3333. Cadastre uma conta, jogue e visite a comunidade. O SQLite local é criado automaticamente em `data/worm.sqlite`. Para esse modo não precisa instalar pacotes.
5. Rode `npm test` em outro terminal para executar os testes automatizados. `npm run build` verifica a sintaxe do servidor.

A base de produção será separada: nenhuma conta de teste local é enviada automaticamente ao Neon. Se já houver dados da V5 que você queira preservar, será necessária uma migração de dados específica.

## 2. Crie o banco de produção no Neon

1. Acesse https://console.neon.tech/ e crie uma conta.
2. Crie um projeto, por exemplo `apple-worm`, e escolha a região próxima da hospedagem. Use o banco padrão `neondb` ou crie um novo.
3. Abra **SQL Editor**, selecione o banco e a branch de produção. No VS Code, abra `server/schema.postgres.sql`, copie todo o conteúdo, cole no editor do Neon e clique em **Run**. As 10 tabelas serão criadas. O script usa `IF NOT EXISTS` e pode ser reaplicado.
4. No painel do projeto, selecione **Connect** e copie a connection string PostgreSQL com pooling habilitado. A URL costuma ter este formato (exemplo, não credencial real):

```text
postgresql://USUARIO:SENHA@HOST-pooler.neon.tech/neondb?sslmode=require
```

Guarde a URL em local seguro. Não a cole no JavaScript, no GitHub, em prints nem em mensagens públicas. Não é necessário mudar `docs/config.js`.

### Teste opcional do PostgreSQL localmente

Execute `npm install`, crie `.env` na raiz com `DATABASE_URL=<URL real>` e rode `node --env-file=.env server/index.cjs`. Acesse `/api/health`; deve retornar `{"ok":true,"database":"postgresql"}`. Use uma branch de teste do Neon se não quiser cadastrar contas de teste na produção. O `.env` está no `.gitignore`. Não execute os testes SQLite com a variável `DATABASE_URL` exportada.

## 3. Envie os arquivos ao GitHub

Crie um repositório vazio, preferencialmente privado, em https://github.com/new. Nome sugerido: `apple-worm-online`. Não marque a criação automática de README para evitar conflito.

Abra o terminal na raiz do projeto e execute, substituindo SEU-USUARIO:

```sh
git init
git add .
git commit -m "Worm Apple V8 — menu central e PWA"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/apple-worm-online.git
git push -u origin main
```

Se o Git pedir seu nome/e-mail, configure `git config --global user.name "Seu nome"` e `git config --global user.email "Seu e-mail"`, então repita o commit. Autentique-se no GitHub conforme instrução do Git. Se estiver atualizando um repositório existente, não use `git init` ou `git remote add origin` novamente: copie os arquivos para a pasta existente e faça commit/push.

A raiz do repositório precisa conter `docs/`, `api/`, `server/`, `package.json` e `vercel.json`. Não suba `.env`, `data/`, `node_modules/` nem arquivos SQLite. O `.gitignore` já os exclui.

## 4. Publique na Vercel

1. Acesse https://vercel.com/new, entre com GitHub e importe `apple-worm-online`. Autorize acesso ao repositório quando solicitado.
2. Em configuração, deixe a raiz como a pasta do `package.json`, Framework Preset **Other**, Node.js **22.x**, Install Command padrão `npm install`. O `vercel.json` configura Build Command `npm run build` e Output Directory `docs`; se a UI pedir, use esses mesmos valores.
3. Em **Environment Variables**, adicione `DATABASE_URL` e cole a URL de conexão do Neon copiada no passo 2. Marque Production. Para Preview, prefira uma branch separada do banco ou não habilite a variável.
4. Clique em **Deploy**. A Vercel instala `pg` e publica frontend e API no mesmo domínio. Não configure GitHub Pages: ele não executa Node.js.
5. Abra o domínio atribuído pela Vercel. Abra também `https://SEU-DOMINIO.vercel.app/api/health`. O esperado é `{"ok":true,"database":"postgresql"}`. Se retornar 500, verifique o SQL, a variável e os logs de funções.
6. Se alterar uma variável depois do deploy, vá a Settings > Environment Variables e depois Deployments > Redeploy.

A Vercel não usa SQLite em produção. O servidor exige `DATABASE_URL` quando a variável `VERCEL` estiver presente. A API é uma função em `api/index.mjs`, com rewrite em `vercel.json`. O diretório `docs` é o único conteúdo estático publicado. Não exponha o banco diretamente ao navegador.

## 5. Valide a versão publicada

- Cadastre uma conta A e jogue a primeira fase. Confirme moedas e estrelas na dashboard.
- Compre uma skin com o saldo acumulado. Saia da conta, entre de novo e confirme a persistência.
- Termine um desafio diário ou semanal; confira o tempo e os pontos no ranking.
- Abra uma janela anônima e crie a conta B. Confirme que o inventário é independente e que a conta B vê a posição da conta A no ranking.
- Publique com A, veja a postagem com B, curta e confira o total. Denuncie com B (a publicação fica oculta apenas para B), exclua com A.
- Faça um novo deploy e confirme que contas e postagens continuam no banco Neon.

## 6. Atualize o jogo

Após editar e testar:

```sh
git add .
git commit -m "Melhorias no jogo"
git push
```

A Vercel cria um novo deploy automaticamente. As tabelas no Neon não são apagadas. Para alterações futuras no banco, aplique migrações SQL separadas, com backup.

## 7. Estrutura

```text
api/index.mjs              entrada da função Vercel
server/index.cjs           API HTTP e regras de negócio
server/db.cjs              adaptador SQLite/PostgreSQL e transações
server/schema.sql          esquema SQLite
server/schema.postgres.sql esquema PostgreSQL
server/levels.json         80 fases e limites de solução
docs/index.html            telas e estrutura
docs/style.css             interface e layout
docs/game.js               jogo e renderização Canvas
docs/engine.js             motor compartilhado
docs/features.js           loja e conquistas
docs/skins.js              catálogo de 53 skins
docs/online.js             integração API e telas online
vercel.json                configuração de deploy
test/                      testes HTTP automatizados
```

## 8. Regras e segurança

- Senhas: hash scrypt com salt; tokens aleatórios armazenados como hashes, expiram em 7 dias. Token e partida ativa ficam no sessionStorage. Banco é a fonte de verdade do progresso e da economia.
- Desafios: diário (fases 31–60) e semanal (61–80), mesmos desafios para todos, renovados em UTC. Pontos = `max(10, round(10000 / (10 + segundos)))`. Só o melhor resultado de cada desafio conta no global. Desfazer desativado. O servidor valida os movimentos e calcula o tempo.
- Comunidade: 60 publicações recentes, texto de 3–500 caracteres, máximo de 3 posts por minuto por usuário, curtida única alternável, exclusão apenas pelo autor, denúncia persistente que oculta a publicação para quem denunciou. E-mail não aparece no feed. As denúncias não removem automaticamente conteúdo para todos. Para moderação inicial, o operador pode consultar `SELECT * FROM post_reports ORDER BY created_at DESC;` no Neon, revisar o conteúdo em `posts` e excluir somente a publicação confirmadamente inadequada pelo `id`. Não há painel administrativo nem comentários nesta edição.
- API usa queries parametrizadas e transações para evitar recompensa duplicada e compra concorrente inconsistente. Em PostgreSQL, as escritas são serializadas por trava transacional; adequado a grupo pequeno, não otimizado para grande escala. Limite de requisições por IP é por instância; não substitui rate limit distribuído.
- A validação de replay não impede bots que enviam soluções legítimas, nem mede perfeitamente latência. Não há anti-cheat completo, recuperação de senha, confirmação de e-mail, MFA, nem importação de contas locais. Para lançamento público amplo, adicione moderação, privacidade, recuperação de conta e proteção contra abuso. Revise também licenças e permissões dos personagens/marcas de terceiros; skins são artes vetoriais próprias inspiradas nessas referências, não licenciadas oficialmente.

## 9. Diagnóstico

| Problema | Verifique |
|---|---|
| `node` não reconhecido | Instale Node.js 22 e reabra o terminal |
| API 500 na Vercel | DATABASE_URL, schema PostgreSQL aplicado, logs das Functions, rede/SSL do Neon |
| API 404 | Raiz do projeto, `vercel.json` e `api/index.mjs` no GitHub |
| Erro na instalação de pg | Conexão com npm; execute `npm install` novamente |
| Dados desaparecem após deploy | `/api/health` precisa indicar postgresql; confirme o mesmo banco/branch |
| Login expirado | Entre novamente; sessionStorage não é compartilhado entre todas as abas |

## Estado dos testes

Testes HTTP SQLite passaram: contas, replay, recompensas, ranking, dashboard, 41 novas skins, isolamento, publicações, curtidas, denúncias e exclusão. Chromium testou as novas telas e a integração por ponte local com a API (o ambiente bloqueia navegação direta ao servidor). A rede deste ambiente também bloqueou a instalação do pacote `pg` (DNS EAI_AGAIN), portanto não foi possível executar a integração PostgreSQL, nem um deploy real na Vercel. O esquema e o adaptador estão incluídos, mas a etapa 5 é obrigatória antes de compartilhar o link. Não há credenciais ou banco remoto criados por este pacote.

Documentação: https://vercel.com/docs/git · https://vercel.com/docs/functions/runtimes/node-js · https://vercel.com/docs/environment-variables · https://neon.com/docs/introduction

### Validação V8

- `npm run build`: passou (verificação de sintaxe).
- `npm test`: 4/4 testes passaram, incluindo comunidade, inventário de 53 skins, replay/recordes e cache PWA simulado.
- Chromium: cadastro, menu ampliado, início de partida, loja com 53 itens, dashboard, ranking e comunidade com curtida testados via ponte para a API local. Em viewport de 390 × 844, a fase 1 foi concluída com toque e o progresso offline permaneceu isolado.
- Não foi realizado deploy real nem teste em celular físico ou conexão com Neon nesta revisão. O botão de tela cheia depende do suporte do navegador; o layout ampliado não depende dele.
