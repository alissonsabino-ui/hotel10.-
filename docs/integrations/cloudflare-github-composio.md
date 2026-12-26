# Hotel10 — integração Cloudflare + GitHub + Composio

**Consulta:** 26/12/2026. **Ambiente:** Villa da Praia Aracaju. **Estado:** implantação parcial, não homologada ponta a ponta.

## Fonte de verdade e implantação

- **GitHub:** `alissonsabino-ui/hotel10.-`, branch principal `main`. Este arquivo foi preparado em uma branch de integração; **não presume que o GitHub já seja a origem dos Workers em produção**.
- **Cloudflare:** domínio existente `hotel-10.site`, Worker principal `hotel10-portal` (preservar). Workers adicionais: `villa-connect`, `villa-admin`, `villa-experiencias`. D1 existente: `villa-quartos-operacao`.
- **Composio:** conexão GitHub ativa. Cloudflare via Composio não ativa; API oficial Cloudflare acessível diretamente. Tailscale via Composio ativa em conta existente.
- **Didit:** conexão solicitada e ainda não autorizada. Não iniciar selfies ou verificações pagas sem credenciais, workflow verificado, privacidade e consentimentos aplicáveis.
- **Hospedin:** API oficial identificada, porém sem autenticação/escopo de leitura homologados. Nunca tratar dados de reserva manuais como sincronizados.
- **TP-Link Deco:** modelos e firmware dos seis equipamentos ainda não verificados. Cadastro no Villa Connect **não autoriza automaticamente Wi-Fi** e não equivale a captive portal.
- **Tailscale:** API de dispositivos acessível; não há comprovação de caminho até a LAN das TVs. Não abrir portas públicas nem modificar rotas sem verificação do impacto.
- **Roku / Android TV:** integração de controle remoto pendente e deve permanecer privada.

## Rotas existentes

| Rota | Serviço | Público? | Estado |
| --- | --- | --- | --- |
| `https://hotel-10.site/` | `hotel10-portal` | Sim | Existente — preservar |
| `https://hotel-10.site/villa-connect` | `villa-connect` | Sim | Implantado, teste real ponta a ponta pendente |
| `https://hotel-10.site/villa-experiencias` | `villa-experiencias` | Sim | Catálogo publicado, integrações reais pendentes |
| `https://villa-admin.hotel-10.site/` | `villa-admin` | Protegido | Cloudflare Access configurado; login de navegador ainda precisa ser homologado |

## Modelo operacional

1. Uma pessoa autorizada registra a estadia **após conferência** no PMS.
2. A administração emite convite temporário individual.
3. O hóspede vincula voluntariamente o dispositivo ao convite.
4. O hóspede solicita limpeza, enxoval, manutenção, café ou recepção.
5. A recepção recebe e conclui os pedidos; governança mantém tarefas com autorização explícita.
6. **Jamais** inferir ausência de hóspedes, check-out ou permissão de entrar em quarto com base em desconexão Wi-Fi ou TV.

## Três produtos

- **Villa FacePass:** CPF como identificador inicial; reconhecimento facial **não habilitado**. CPF nunca é senha. Verificação biométrica exige provedor confiável, políticas LGPD e alternativa assistida.
- **Villa Concierge:** catálogo publicado; fila de solicitações implementada no código dos Workers, mas precisa de teste autenticado real.
- **Villa RoomOS:** interface publicada; funções de controle da TV, do ar e do Wi-Fi não homologadas.

## Critérios de homologação obrigatórios

- [ ] Abrir o site principal sem regressões.
- [ ] Autenticar o painel via Cloudflare Access e verificar isolamento de usuários não autorizados.
- [ ] Criar estadia de teste apenas em ambiente de teste ou com dados fictícios identificados, sem poluir produção.
- [ ] Gerar convite, abrir pelo navegador móvel, vincular dispositivo, emitir solicitação e concluir na recepção; verificar registros no D1.
- [ ] Testar expiração, revogação, duplicação, rate limit e bloqueio de acesso ao quarto de terceiros.
- [ ] Verificar autenticação da API Hospedin, IDs, escopo somente leitura e consistência antes de sincronizar.
- [ ] Identificar modelos/firmwares Deco e confirmar capacidade de integração antes de alterar a rede.
- [ ] Validar Didit: sessão, webhook assinado, timeout, cancelamento, eliminação de biometria e custos.
- [ ] Homologar acesso privado às TVs sem exposição de equipamentos.
- [ ] Revisar conformidade LGPD, política de retenção e alternativa à biometria.
- [ ] Avaliar custos e limites gratuitos das plataformas antes de ativar rotinas automáticas.

## Referências oficiais

- Cloudflare Workers: https://developers.cloudflare.com/workers/
- Cloudflare D1: https://developers.cloudflare.com/d1/
- Cloudflare Access: https://developers.cloudflare.com/cloudflare-one/
- Tailscale: https://tailscale.com/docs/
- Hospedin: https://pms.hospedin.com/api/v3/docs
- Didit: https://docs.didit.me/
- WebAuthn: https://www.w3.org/TR/webauthn-3/

**Segurança:** não incluir credenciais, CPFs, nomes reais de hóspedes, tokens, IDs de sessão, links de selfie, endereços privados ou senhas neste repositório. Publicação exige testes e aprovação; esta branch não aciona alterações na produção.
