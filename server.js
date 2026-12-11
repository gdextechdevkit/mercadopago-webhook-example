// Exemplo independente: receber e validar webhooks do Mercado Pago.
// Não é o código interno da gdex nem um projeto oficial do Mercado Pago.
const crypto = require('crypto');
const express = require('express');

const app = express();
app.use(express.json());

const SECRET = process.env.MP_WEBHOOK_SECRET; // assinatura secreta do painel "Suas integrações"
const ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN; // credencial para consultar o pagamento
const PORT = process.env.PORT || 3000;

// "ts=1704908010,v1=abc123..." -> { ts, v1 }
function parseSignature(header = '') {
  const parts = {};
  for (const item of header.split(',')) {
    const [key, value] = item.split('=');
    if (key && value) parts[key.trim()] = value.trim();
  }
  return parts;
}

// Valida o header x-signature conforme a documentação do Mercado Pago:
// manifesto "id:[data.id];request-id:[x-request-id];ts:[ts];" assinado com HMAC SHA256.
function isValidSignature(req) {
  const { ts, v1 } = parseSignature(req.get('x-signature'));
  if (!ts || !v1 || !SECRET) return false;

  const requestId = req.get('x-request-id');
  const dataId = req.query['data.id'];

  // Partes ausentes na notificação são removidas do manifesto.
  let manifest = '';
  if (dataId) manifest += `id:${String(dataId).toLowerCase()};`;
  if (requestId) manifest += `request-id:${requestId};`;
  manifest += `ts:${ts};`;

  const expected = crypto.createHmac('sha256', SECRET).update(manifest).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(v1);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

app.post('/webhooks/mercadopago', async (req, res) => {
  if (!isValidSignature(req)) return res.sendStatus(401);

  // Responda 200 ou 201 rápido: o Mercado Pago espera até 22 segundos.
  res.sendStatus(200);

  try {
    const type = req.body.type || req.query.type;
    const id = req.body.data?.id || req.query['data.id'];
    if (type !== 'payment' || !id) return;

    // A notificação só avisa que algo mudou; consulte o pagamento na API.
    const response = await fetch(`https://api.mercadopago.com/v1/payments/${id}`, {
      headers: { Authorization: `Bearer ${ACCESS_TOKEN}` },
    });
    const payment = await response.json();
    console.log(`Pagamento ${payment.id}: ${payment.status}`);
    // Aqui você atualiza o pedido no seu sistema (ex.: liberar o acesso se "approved").
  } catch (error) {
    console.error('Erro ao processar a notificação:', error.message);
  }
});

app.listen(PORT, () => console.log(`Webhook ouvindo na porta ${PORT}`));
