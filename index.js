require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const db = require('./db');
const app = express();
const port = process.env.PORT || 3000;

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// Helper: parse amount and description from message text (Portuguese/English)
function parseExpense(text) {
  if (!text) return null;
  // normalize
  const t = text.trim();
  // find first number like 12.50 or 12,50 or 100
  const amountMatch = t.match(/(\d+[.,]?\d{0,2})/);
  if (!amountMatch) return null;
  let amountStr = amountMatch[1].replace(',', '.');
  const amount = parseFloat(amountStr);
  if (isNaN(amount)) return null;
  // take the rest as description (remove keywords like 'gasto' or 'despesa' or 'expense')
  const withoutAmount = t.replace(amountMatch[0], '').replace(/^(gasto|despesa|expense)\s*/i, '').trim();
  const description = withoutAmount.length ? withoutAmount : 'sem descrição';
  return { amount, description };
}

// Webhook endpoint to receive incoming WhatsApp messages (Twilio sandbox or similar).
// Twilio sends form-urlencoded with fields 'From' and 'Body'.
app.post('/webhook', (req, res) => {
  const from = req.body.From || req.body.from || req.body.from_number || 'unknown';
  const body = req.body.Body || req.body.body || '';

  const parsed = parseExpense(body);
  if (!parsed) {
    const message = `Para registrar uma despesa envie no formato: 'gasto 12,50 almoço'`;
    res.set('Content-Type', 'text/xml');
    return res.send(`<Response><Message>${message}</Message></Response>`);
  }

  // insert into DB
  const sql = `INSERT INTO expenses (from_number, amount, description) VALUES (?, ?, ?)`;
  db.run(sql, [from, parsed.amount, parsed.description], function (err) {
    if (err) {
      console.error('DB insert error', err);
      const message = 'Erro ao registrar a despesa. Tente novamente.';
      res.set('Content-Type', 'text/xml');
      return res.send(`<Response><Message>${message}</Message></Response>`);
    }

    const message = `Registrado: R$ ${parsed.amount.toFixed(2)} — ${parsed.description}`;
    res.set('Content-Type', 'text/xml');
    return res.send(`<Response><Message>${message}</Message></Response>`);
  });
});

// Simple listing endpoint for testing
app.get('/expenses', (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  db.all(`SELECT id, from_number, amount, description, created_at FROM expenses ORDER BY created_at DESC LIMIT ?`, [limit], (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json(rows);
  });
});

app.listen(port, () => {
  console.log(`WhatsApp Expense Bot listening on port ${port}`);
});
