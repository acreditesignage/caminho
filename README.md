# CAMINHO - versao 0.2.0

**Encontre. Retorne. Cresca. Sirva.**

PWA em portugues brasileiro, com cinco jornadas de 30 dias: conhecer Jesus, novo convertido, retorno, proposito e ministerio. Cada uma tem referencias biblicas, reflexao original, pratica e oracao. Conteudo inicial para revisao teologica e pastoral. As diversas tradicoes cristas podem interpretar passagens e ministerios de formas diferentes.

## Executar localmente

Requer Node.js 20 ou superior. Nao ha dependencias externas, nem chave de API.

```sh
npm test
npm start
```

Abra http://localhost:8080. O service worker funciona em localhost e HTTPS. Na primeira visita com internet, aguarde a instalacao do cache antes de testar offline. No iPhone, abra o endereco HTTPS no Safari e escolha Compartilhar > Adicionar a Tela de Inicio. No Android, use a opcao de instalacao do Chrome quando disponivel.

## Publicar

Crie um repositorio separado (por exemplo, `caminho`), envie os arquivos da pasta e conecte-o ao Railway ou a outro provedor HTTPS. O Dockerfile e railway.json configuram o servidor Node, porta dinamica PORT e healthcheck /health. Nao e preciso banco de dados para esta versao. Tambem pode hospedar os arquivos estaticos (index.html, style.css, app.js, content.js, sw.js, manifest.webmanifest e icons/), por HTTPS, em uma pasta consistente. Ao atualizar, altere a versao do cache em sw.js. O service worker aguarda o fechamento das abas da versao anterior para ativar a nova versao; depois, reabra o aplicativo. O projeto Railway caminho foi criado no workspace acreditesignage. A publicacao deve ser confirmada no ambiente de producao.

## Disponivel agora

- 5 jornadas e 150 licoes, com progresso local independente por jornada.
- Reflexao em destaque, indice pesquisavel de referencias e temas biblicos, 10 respostas de estudo curadas, momento de oracao.
- Leitura por voz sintetica do proprio navegador, quando suportada (a disponibilidade offline depende da voz instalada).
- Diario com criacao, edicao, exclusao, exportacao e restauracao local de registros e progresso. Sem cadastro, sem conta em nuvem, sem analytics.
- Manifesto PWA, icones, service worker para estudos offline, compartilhamento e instrucoes de instalacao.

## Limites e seguranca

O indice biblico nao inclui o texto integral de uma traducao. O usuario precisa de uma Biblia para ler as passagens. Integrar uma traducao licenciada ou em dominio publico, conferindo direitos e qualidade textual, e uma etapa posterior. O guia e baseado em respostas escritas e busca por palavras-chave: nao e IA generativa, nao da profecias e nao certifica chamados. O diario usa localStorage, sem criptografia, e nao sincroniza entre dispositivos. A exportacao e JSON sem criptografia para backup manual. A restauracao une o progresso e preserva a anotacao mais recente quando os identificadores coincidem; backups antigos podem reintroduzir registros apagados. Guarde os arquivos com seguranca e nao compartilhe dados pessoais. O compartilhamento depende de suporte do navegador. A limpeza do navegador apaga os dados. A hospedagem pode manter logs tecnicos. Nao solicite relatos de terceiros nem informacoes de alta sensibilidade; revise privacidade, protecao de menores, seguranca, LGPD e conteudo pastoral antes da abertura publica.

## Proximas etapas

1. Validar os estudos com liderancas de diferentes tradicoes, a interface com usuarios voluntarios e a instalacao em Android/iOS reais.
2. Publicar piloto HTTPS; obter feedback sem coletar relatos espirituais por padrao.
3. Integrar texto biblico autorizado, busca e leitura por livro/capitulo/versiculo.
4. Assistente de estudos com IA exclusivamente por texto: backend, referencias verificaveis, privacidade, moderacao, protecao de menores, orientacao em crises e limites explicitos. Sem profecias, diagnósticos espirituais ou substituicao de atendimento pastoral/profissional. Nao expor chaves de API ao cliente.
5. Conta opcional e sincronizacao segura somente com consentimento e controles de exclusao/exportacao; diario privado por padrao. Avaliar riscos antes de enviar conteudo sensivel ao servidor.
6. Pedidos de oracao e conexao com comunidades, escola ministerial ampliada e painel pastoral, com compartilhamento granular e voluntario; canais de denuncia e verificacao de liderancas. Nao publicar pedidos nem entregar dados a igrejas sem autorizacao explicita.

## Versão 0.3.0
Leitor online Almeida 1911, seleção dos 66 livros (1.189 capítulos), fonte Midvash com atribuição, links diretos para passagens e estudos, leitura em voz do navegador, sete módulos introdutórios de formação ministerial e convites voluntários pelo WhatsApp. A Bíblia integral exige internet; as jornadas permanecem offline após a instalação. A integração bíblica usa CORS direto em https://api.midvash.com e não transmite diário ou progresso. A fonte recebe a referência e dados técnicos de conexão. A IA generativa e a revisão pastoral ainda estão pendentes. Conteúdo bíblico: Almeida 1911, domínio público declarado pelo fornecedor (https://api.midvash.com/v1/versions/alm1911). Documentação: https://api.midvash.com/pt-br.

## Versão 0.4.0
Planos de 7, 14 e 30 dias baseados nas jornadas existentes, pedidos de oração privados com backup integrado, convite de acompanhamento pastoral e piloto de assistente bíblico. O armazenamento continua local e não criptografado. O piloto fica desativado por padrão. Configuração pelo responsável no Railway: CAMINHO_AI_ENABLED=true, OPENAI_API_KEY (segredo), CAMINHO_AI_MODEL (modelo disponível na conta) e CAMINHO_AI_ACCESS (segredo aleatório de pelo menos 24 caracteres). Não cole segredos no GitHub, frontend ou chats. A Responses API usa store:false, até 700 tokens de saída por pergunta e limites em memória de 20 consultas/hora, 50/dia e 2 simultâneas por instância. Limites reiniciam com o processo e não substituem orçamento externo. A API pode ter custos separados do ChatGPT. O ditado opcional da versão 0.4.0 foi removido na versão 0.9.2. A conversa pastoral é um convite voluntário, não um cadastro de pastores ou compartilhamento de dados. Veja REVISAO-PASTORAL.md.

## Versão 0.5.0
Escola bíblica com 12 estudos, sete dias de oração e simplicidade (sem restrição alimentar), planejamento missionário de seis passos, progresso local integrado ao backup e compartilhamento voluntário de resumo sem diário ou pedidos de oração. Diretório e painel editorial são pilotos desativados por padrão. Para habilitar em uma instância única, montar volume persistente gravável em /data, configurar CAMINHO_COMMUNITY_FILE=/data/community.json, CAMINHO_COMMUNITY_ENABLED=true e CAMINHO_ADMIN_ACCESS (segredo aleatório de pelo menos 32 caracteres, exclusivamente no servidor). O painel permite registrar decisões de revisão e publicar/retirar dados institucionais públicos após conferência e autorização. Não edita textos, não cria contas de pastores, não recebe cadastros públicos, não acompanha discípulos remotamente. O código administrativo compartilhado é apenas para piloto; antes de ampliação, substituir por autenticação individual, funções, auditoria, backups, moderação e revisão de proteção de dados. Não configurar múltiplas réplicas com este armazenamento em arquivo. Nenhuma instituição fictícia é publicada.

## Versão 0.6.0
Contas opcionais por convite (participante e líder), códigos individuais de alta entropia armazenados apenas por hash, autorização de compartilhamento de resumo numérico com um líder identificado, revogação e validade de sete dias. O admin vê apelidos, identificadores e papéis; não vê o conteúdo dos compartilhamentos. Diário, pedidos, histórico da IA e textos privados nunca são enviados pelo módulo. O código fica somente em memória na tela e deve ser guardado em local seguro pelo titular. A exclusão da conta remove os compartilhamentos associados no armazenamento ativo, sem apagar o diário local. Cópias de segurança e logs exigem política própria. Leitor bíblico ajustado para os nomes canônicos do provedor Midvash, com validação de livro e capítulo.

O piloto de contas permanece desativado por padrão. Para um ambiente controlado com uma única instância, volume persistente gravável, CAMINHO_ACCOUNTS_FILE=/data/accounts.json, CAMINHO_ACCOUNTS_ENABLED=true e CAMINHO_ADMIN_ACCESS (segredo aleatório no servidor, mínimo 32 caracteres). Antes de habilitar para pessoas reais, revisar LGPD, termos, proteção de dados sensíveis, retenção, revogação, teste real de permissões e segurança e política de backups. Compartilhamento expirado não deve ser retornado pela API; a limpeza física depende de atividade no servidor. Não há autoinscrição pública, sincronização do diário ou autenticação por e-mail. A IA e o painel editorial continuam com suas configurações separadas. Não usar múltiplas réplicas com armazenamento em arquivo.

## Versão 0.7.0
Tela inicial simplificada, entrada para a jornada e recursos agrupados por leitura, formação e comunhão. Em Mais > Como usar o CAMINHO, o diagnóstico consulta o servidor, o capítulo público João 3 e os estados dos pilotos de IA, diretório e contas, sem enviar dados privados. O comando de inicialização executa a suíte automatizada antes de abrir o servidor; /health retorna versão e indicação da execução. Em 4 de dezembro de 2026, a versão 0.6.0 respondeu externamente com HTTP 200 na página inicial e no endpoint /health; o fornecedor Midvash retornou João 3. Isso não substitui a validação de interações, áudio e instalação em aparelhos reais. Consulte LANÇAMENTO.md para o roteiro do piloto.

## Versão 0.8.0
O leitor consulta a API bíblica por meio do próprio servidor CAMINHO, em /api/bible/<livro>/<capitulo>. O proxy permite apenas a origem e a tradução Almeida 1911 configuradas, verifica a correspondência de livro e capítulo, preserva atribuição e utiliza cache em memória (128 capítulos, 24 horas), revalidação ETag e até seis consultas distintas simultâneas. Não encaminha cabeçalhos nem credenciais do usuário. A versão integral ainda depende de internet. O armazenamento dos pilotos em Railway exige volume em /data e arquivos /data/caminho/community.json e /data/caminho/accounts.json. As funções protegidas permanecem desabilitadas se o caminho estiver incorreto ou sem permissão de escrita. Para testes locais, é possível usar diretórios temporários fora do Railway. As credenciais continuam exclusivamente no ambiente do servidor. Não usar armazenamento efêmero para dados reais. O volume, se provisionado, pode gerar cobrança. Nenhuma conta real deve ser criada até revisão humana de privacidade e segurança.

## Versão 0.9.0
Em Mais > Revisão editorial, o botão Verificar infraestrutura consulta POST /api/admin/preflight com o código administrativo, mesmo quando os pilotos permanecem desativados. O servidor verifica a gravação e leitura de arquivos temporários separados, remove-os e informa somente estados booleanos. Não abre registros de pessoas, não cria contas e não chama a API de IA. Sessões locais de administração e contas são bloqueadas ao sair da tela, ocultar o aplicativo ou após até cinco minutos da última consulta bem-sucedida. Isso reduz a exposição local, mas não revoga códigos individuais no servidor.

## Versão 0.9.1 — correção do volume
Railway monta volumes com proprietário root. A configuração RAILWAY_RUN_UID=0 permite a preparação de /data/caminho na inicialização, antes de reduzir UID e GID para 1000. O servidor não deve rodar como root nesse ambiente. Após reduzir privilégios e executar os testes, grava, lê e remove arquivos temporários em ambos os caminhos de dados. /health informa storage=ready apenas se as duas verificações tiverem sucesso; não revela caminhos, credenciais ou registros. A configuração de conta, diretório e IA continua independente. Não habilitar cadastro real até revisão e validação.

## Versão 0.9.2
Por decisão do responsável, o assistente bíblico de IA usa somente texto. Foram removidos os controles e a implementação de ditado, reconhecimento de fala e leitura de respostas de IA. A política de permissões do servidor bloqueia o microfone. A leitura em voz alta das passagens bíblicas e das lições (síntese do navegador, sem IA generativa) permanece separada. Nenhuma chave ou ativação de IA foi alterada.

## Versão 0.9.3
Bíblia e devocionais: seleção de voz em português, preferência automática por vozes aprimoradas brasileiras quando identificáveis, ajuste de ritmo e prévia. Preferências locais, sem contratação de serviço de voz. A qualidade depende das vozes do aparelho. A IA continua apenas por texto. A leitura bíblica não anuncia cada número de versículo.
