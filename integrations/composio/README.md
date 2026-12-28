# Hotel10 – Composio (pré-integração)

Base proposta: `integration/cloudflare-composio-2026-12-26`, repositório `alissonsabino-ui/hotel10.-`, em 28/12/2026. A branch contém especificação, sem runtime do portal. Este módulo independente não modifica a produção, não abre portas, não grava hóspedes, nem altera permissões. GitHub MCP confirmou o acesso real ao repositório. O CLI local ainda não está instalado e a execução real deste wrapper ainda requer autenticação; testes são simulados.

## Requisitos
Node.js 22+ (testado no 24), CLI Composio oficial, conta GitHub já autorizada e cotas existentes. Nenhuma dependência npm.

1. Instalar CLI somente após aprovação: https://docs.composio.dev/docs/cli
2. Verificar `composio --version` e `composio whoami`; login somente se necessário. Não compartilhar chave/tokens.
3. Inspecionar `composio execute GITHUB_GET_A_REPOSITORY --get-schema`.
4. Definir `COMPOSIO_GITHUB_ACCOUNT` com o ID ou alias da conta existente em variável de ambiente local. Não versionar credenciais ou identificadores privados.
5. Executar `node integrations/composio/check.mjs`.
6. Testes offline: `node --test integrations/composio/check.test.mjs`.

A função executa uma única consulta de metadados, exige o repositório esperado e retorna somente campos necessários. Sem repetição automática, sem escrita e sem fallback para outra conta. O código espera a estrutura `successful/data` observada no MCP e descrita na documentação CLI; validar essa estrutura na primeira execução CLI real. Para uso futuro no Worker, portar para backend com secrets exclusivamente no servidor e confirmar autorização Cloudflare Access, limites e orçamento antes de ativar. Não incorporar o CLI em um Worker.

Referências: https://docs.composio.dev/docs/cli/workflows ; https://docs.composio.dev/docs/cli/configuration ; https://docs.composio.dev/reference/v3/rate-limits
