# WhatsApp Expense Bot

Projeto mínimo em Node.js que registra despesas enviadas por WhatsApp (via Twilio Sandbox ou webhook similar) em um banco SQLite.

Funcionalidades:
- Recebe mensagens via webhook (`/webhook`).
- Parseia mensagens no formato português/inglês (ex.: `gasto 12,50 almoço` ou `expense 12.50 lunch`).
- Grava em banco SQLite (`/data/expenses.db`).
- Rota de teste `/expenses` para listar as despesas gravadas.

Formato esperado de mensagem
- Exemplos válidos:
  - `gasto 12,50 almoço`
  - `despesa 100 aluguel`
  - `expense 7.5 coffee`

Como rodar (local)

1. Instale Node.js (v16+ recomendado) e npm
2. Clone/copiei este diretório e instale dependências:

```bash
cd whatsapp-expense-bot
npm install
```

3. Rode o servidor:

```bash
npm start
```

4. Exponha localmente com ngrok (ou configure seu webhook na Twilio/Meta):

```bash
ngrok http 3000
```

5. Aponte o webhook do seu provedor de WhatsApp (ex.: Twilio sandbox) para:

https://<seu-ngrok>.ngrok.io/webhook

Testando com curl (simulando Twilio webhook)

```bash
curl -X POST https://<seu-ngrok>.ngrok.io/webhook \
  -d "From=whatsapp:+5511999999999" \
  -d "Body=gasto 12,50 almoço"
```

Ver as despesas salvas (navegador ou curl):

```bash
curl http://localhost:3000/expenses
```

Próximos passos / melhorias sugeridas
- Dockerfile para execução isolada
- Integração direta com WhatsApp Cloud API (Meta)
- Autenticação para a rota `/expenses`
- Classificação automática por categorias

Licença: MIT
