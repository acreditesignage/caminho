# CAMINHO — roteiro do piloto gratuito

## Objetivo
Testar a clareza dos estudos, a facilidade de instalação e o cuidado com a privacidade com participantes adultos voluntários. Não estabelecer metas de conversão nem medir a maturidade espiritual de alguém pelo número de lições concluídas.

## Antes de convidar
- Revisar as referências bíblicas e as orientações com responsáveis pastorais.
- Conferir a página Ajuda e configurações > Como usar o CAMINHO > Verificar agora.
- Validar Safari no iPhone e Chrome no Android, incluindo instalação, leitura, áudio, diário, exportação e restauração com dados fictícios.
- Confirmar que as contas, o diretório e a IA aparecem como em preparação enquanto não estiverem configurados e revisados.
- Não solicitar relatos privados, dados de terceiros ou pedidos de oração em grupos públicos.

## Piloto inicial
Convidar de 5 a 10 adultos voluntários, com acesso gratuito. Explicar que o conteúdo está em revisão. Pedir feedback sobre clareza, funcionamento e acessibilidade, sem registrar crenças, saúde, identidade ou relatos pessoais. Corrigir falhas antes de expandir. A instalação não é obrigatória.

## Texto de apresentação
CAMINHO é um aplicativo gratuito de evangelismo e discipulado cristão. Reúne cinco jornadas de 30 dias, estudos bíblicos, momentos de oração e formação para o serviço. É possível começar sem cadastro, no próprio ritmo. O projeto está em fase piloto e o conteúdo passa por revisão humana. Não substitui a Bíblia, a comunidade cristã ou o cuidado profissional.

Acesse: https://caminho-production-17980a22.up.railway.app/

## Limites do lançamento
Os pilotos de IA, administração, contas e diretório permanecem desativados até a configuração segura de credenciais e armazenamento, revisão de privacidade e teste funcional. Não anunciar recursos ainda desativados como disponíveis. Não cadastrar igrejas fictícias ou publicar dados institucionais sem autorização.

## Infraestrutura de dados (0.8.0)
Preparar volume persistente pequeno em /data, revisar custos e conferir permissões de /data/caminho. Definir CAMINHO_COMMUNITY_FILE=/data/caminho/community.json e CAMINHO_ACCOUNTS_FILE=/data/caminho/accounts.json. Manter CAMINHO_COMMUNITY_ENABLED, CAMINHO_ACCOUNTS_ENABLED e CAMINHO_AI_ENABLED como false até configurar os respectivos segredos e concluir os testes e revisões. A chave administrativa deve ser criada por meio seguro; nunca incluí-la em commits, documentação ou mensagens públicas.
