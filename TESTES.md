# Validacao da versao 0.1.0

- `npm test`: aprovado, 5 jornadas, 150 licoes, 10 respostas curadas e manifesto/arquivos PWA.
- Servidor Node: rota de saude e nove rotas de arquivos testadas com cliente HTTP, respostas 200.
- Chromium: interface HTML autonoma renderizada em tamanhos de celular (390 x 844) e desktop (1280 x 850). Testados: navegacao, listagem de 30 dias, conclusao de lição, progresso, criacao/edicao/exclusao de diario, tratamento de texto como texto (nao HTML executavel), busca biblica, guia, exportacao JSON e exclusao de dados. Sem erros JavaScript durante esses fluxos.
- Restricao: o navegador de teste bloqueou a navegacao HTTP local por politica administrativa. Na validacao da interface, o armazenamento foi simulado em memoria. Persistencia real entre sessoes, cache/offline do service worker, instalacao em aparelhos fisicos e sintese de voz ainda precisam de teste em ambiente HTTPS.
- Nao houve publicacao externa nem conexao com uma API de IA. Conteudo inicial nao passou por revisao pastoral independente.

# Validacao da versao 0.2.0

- `npm test`: aprovado, 150 licoes e 10 guias preservados.
- Testes Node: mesclagem de progresso, deduplicacao, anotacao mais recente, arquivos invalidos e restauracao repetida; aprovados.
- Service worker: testes em ambiente simulado (VM), incluindo cache dos nove recursos, navegacao offline, limpeza apenas do cache do aplicativo e exclusao de rotas externas; aprovados.
- Servidor HTTP real: 11 rotas, cabecalhos CSP, HEAD, healthcheck, rejeicao de POST e arquivos nao publicos; aprovados.
- Corrigido o redesenho integral ao perder/recuperar conexao, que podia apagar texto ainda nao salvo.
- Pendente: teste de interface da restauracao em navegador real, persistencia em aparelhos reais, instalacao e offline em HTTPS, revisao pastoral, deploy e integracao de IA.

## Validação 0.3.0
Testes automatizados incluem catálogo bíblico, interpretação de referências, validação de respostas simuladas, módulos, compartilhamento, sintaxe do aplicativo, cache offline e rotas. A resposta de capítulos do provedor real, navegador em iOS/Android, áudio e links WhatsApp exigem validação funcional em produção; não confundir testes simulados com verificação de rede real. O Dockerfile exige testes aprovados para concluir a construção.

## Validação 0.4.0
Testes adicionados para migração de dados, backup de pedidos e planos, autenticação e consentimento do piloto, origem, limites de chamadas e integração simulada de IA. O Dockerfile executa npm test. Ainda é necessária validação real em navegadores e aparelhos, revisão pastoral, integração real com IA após configuração, e verificação da privacidade antes de qualquer acompanhamento compartilhado. Não há painel administrativo autenticado ou sincronização nesta versão.

## Validação 0.5.0
Adicionados testes de catálogo de estudos, progresso local e restauração legada, autenticação administrativa, origem, autorização institucional, persistência em arquivo temporário e retirada de publicação. Os dados de teste são fictícios e isolados. O serviço deve permanecer com diretório e painel desativados até configurar volume e segredo e realizar validação real. A publicação no Railway não comprova funcionamento em todos os navegadores, revisão pastoral ou ativação do piloto de IA.

## Validação 0.6.0
Testes de API em armazenamento temporário para contas individuais, hashes, papéis, autorização específica, isolamento entre líderes, revogação, expiração, exclusão e desativação do piloto. Testes adicionais para identificadores canônicos dos livros bíblicos. A construção Docker executa npm test; o status de deploy isoladamente não demonstra o resultado de cada teste, nem valida uma chamada real do provedor bíblico. Nenhuma conta real é criada por esses testes. A validação em HTTPS, aparelhos reais e ambiente com volume persistente continua necessária.

## Validação 0.7.0
Adicionados testes de consistência de navegação, rotas, manifesto de cache e versão. A inicialização pelo comando node launch.js exige sucesso de npm test e registra o resultado em /health. O diagnóstico é técnico e não valida todos os fluxos da interface. Permanecem pendentes testes de navegação, armazenamento, instalação e áudio em aparelhos reais, revisão pastoral e validação dos pilotos com infraestrutura configurada.

## Validação 0.8.0
Catálogo do servidor comparado com os 66 livros e 1.189 capítulos do cliente. Testes simulados de respostas do fornecedor, atribuição, cache, revalidação ETag, capítulos inválidos e verificação do caminho de armazenamento. O fornecedor real retornou João 3 com 36 versículos e crédito de domínio público. Após publicar, confirmar o endpoint /api/bible/john/3 no próprio CAMINHO. O armazenamento montado requer validação real antes de liberar pilotos.

## Validação 0.9.0
Testes automatizados do preflight protegido incluem autenticação, origem, rejeição de corpos de requisição, leitura e escrita temporárias, remoção dos arquivos de teste, preservação do arquivo editorial existente, ausência de credenciais na resposta e ambiente incompleto. A validação real do volume depende de provisionamento e configuração do segredo pelo responsável; não confundir a simulação em diretório temporário com um teste do volume real. O bloqueio das telas restritas ainda requer teste de interação em aparelhos reais.

## Validação 0.9.1
A verificação de inicialização do armazenamento é executada depois da redução de privilégios. A saúde pública distingue ready, pending e not_run, sem dados privados. O teste HTTP de servidor iniciado diretamente espera not_run. O preflight administrativo continua protegido. A preparação não modifica arquivos de cadastro existentes.

## Validação 0.9.2
Testes automatizados verificam que a interface de IA preserva a pergunta escrita e o consentimento, que não contém controles nem funções de voz, e que o servidor envia a política microphone=(). A leitura bíblica e das lições continua separada. A API de IA permanece dependente de credenciais e validação real.

## Validação 0.9.3
Testes simulados de seleção, idioma, ritmo, divisão de texto e cancelamento. A qualidade sonora real e a disponibilidade de vozes devem ser conferidas no aparelho.
