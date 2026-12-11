# Exemplo de webhook do Mercado Pago (Node.js)

Exemplo **independente** e mínimo de como receber notificações de webhook do Mercado Pago e validar a assinatura (`x-signature`) antes de processar. Não é o código interno da gdex nem um projeto oficial do Mercado Pago.

## O que o exemplo faz

1. Recebe `POST /webhooks/mercadopago`.
2. Valida o header `x-signature` com HMAC SHA256, usando o manifesto `id:[data.id];request-id:[x-request-id];ts:[ts];` e a assinatura secreta da sua aplicação.
3. Responde `200` imediatamente (o Mercado Pago espera até 22 segundos).
4. Consulta o pagamento em `GET /v1/payments/{id}` e registra o status.

## Como rodar

```bash
npm install
cp .env.example .env   # preencha MP_WEBHOOK_SECRET e MP_ACCESS_TOKEN
export $(grep -v '^#' .env | xargs)
npm start
```

Requer Node.js 18 ou superior. Para testar localmente, exponha a porta com um túnel e cadastre a URL em **Suas integrações > Webhooks** no painel do Mercado Pago.

## Segurança

- Nunca coloque a assinatura secreta nem o access token no código ou neste repositório.
- Se a assinatura for inválida, o exemplo responde `401` e não processa nada.

Documentação oficial: https://www.mercadopago.com.br/developers/pt/docs/your-integrations/notifications/webhooks

## Licença

MIT.
