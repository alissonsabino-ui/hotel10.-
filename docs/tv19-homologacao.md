# Hotel10 — Homologação segura da Android TV do quarto 19
Data da revisão: 2026-12-25. Estado: **parcial; não homologado ponta a ponta**.

## Evidências
- Fotografias fornecidas pelo responsável mostram Android TV denominada **Quarto 19**.
- IP local fotografado: `192.168.21.123`.
- Porta de conexão fotografada: `34965` (**dinâmica, não é garantido que permaneça válida**).
- Entrada em **Dispositivos pareados**: `aliss@NOTEBOOKALISSON`.
- Isso **não comprova** que ADB esteja conectado agora, nem que existam rotas Tailscale funcionais para esta TV.

## Procedimento mínimo (somente leitura)
1. Usar Android SDK Platform Tools oficial (https://developer.android.com/tools/releases/platform-tools).
2. Conferir na tela da TV o endereço e a porta da **depuração por Wi-Fi** atuais. Não confundir com a porta temporária de pareamento.
3. No notebook autorizado e na rede permitida, executar `adb devices -l`, depois `adb connect IP:PORTA`; verificar que `adb devices` retorna estado `device`.
4. Executar `scripts/audit-tv19.ps1` no notebook Windows. O script só consulta `getprop` e salva um JSON **local**, sem credenciais nem dados de hóspedes.
5. Revisar o JSON antes de eventual ingestão em banco protegido. Não publicar logs brutos, serial, IMEI, contas, endereço MAC, SSID, arquivos privados, lista de contatos ou dados pessoais.
6. Restringir o acesso ao agente de coleta e desligar a depuração quando desnecessária.

## Integração privada proposta
- TV (LAN) → agente local autorizado no NotebookAlisson → rede privada Tailscale → ingestão autenticada no Hotel10.
- Nenhum comando ADB é executado em Workers; Cloudflare recebe **somente eventos sanitizados** por API autenticada, se/quando implantada.
- Não ativar Tailscale Funnel, Cloudflare Tunnel público, NAT/port forwarding, alteração de ACL/grants, IP forwarding, advertising/approval de subnet routes sem testes e aprovação específica.
- A rede `192.168.21.0/24` e as políticas de Tailscale precisam ser verificadas, e a TV deve estar alcançável a partir do host coletor.
- O Worker existente `hotel10-portal` e o domínio `hotel-10.site` devem ser preservados. Não presumir que exista API de ingestão publicada.

## Contrato de evidência
Campos mínimos: `schema_version`, `asset_id`, `source`, `collected_at_utc`, `device`, `status`.
- **observado**: leitura comprovada no dispositivo com data.
- **inferido**: hipótese do modelo, nunca misturar ao campo observado.
- **indisponível**: instrumento não respondeu ou não há permissão.
Identificadores de rede e segredos não entram em repositórios públicos.

## Critérios de aceite
- [ ] ADB responde `device` na rede local.
- [ ] Modelo/versão Android identificados por saída real.
- [ ] JSON local validado (sem dados pessoais).
- [ ] Permissões e rotas Tailscale verificadas com evidências atuais.
- [ ] API privada de ingestão existente, autenticada e testada.
- [ ] Evento consultável na base Hotel10 com origem e data.
- [ ] Monitoramento e retenção configurados.
- [ ] Segurança: ADB não exposto, sem custos novos, sem permissões ampliadas.

## Referências oficiais
- Android Debug Bridge: https://developer.android.com/tools/adb
- Android SDK Platform Tools: https://developer.android.com/tools/releases/platform-tools
- Tailscale subnet routers: https://tailscale.com/docs/features/subnet-routers
- Cloudflare private connectivity: https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/
- Cloudflare Workers: https://developers.cloudflare.com/workers/

Não declarar homologação integral enquanto qualquer critério de aceite estiver pendente.
