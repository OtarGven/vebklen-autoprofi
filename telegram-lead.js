exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  };
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Метод не поддерживается.' }) };
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'Получатель заявок пока не настроен. Проверьте переменные Netlify.' }) };
  }

  let data;
  try { data = JSON.parse(event.body || '{}'); }
  catch { return { statusCode: 400, headers, body: JSON.stringify({ error: 'Некорректные данные формы.' }) }; }

  const name = String(data.name || '').trim().slice(0, 100);
  const phone = String(data.phone || '').trim().slice(0, 40);
  const message = String(data.message || '').trim().slice(0, 1000);
  if (!name || !phone) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Укажите имя и телефон.' }) };
  }

  const safe = (s) => s.replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const text = `🚗 <b>Новая заявка с сайта АвтоПрофи</b>\n\n<b>Имя:</b> ${safe(name)}\n<b>Телефон:</b> ${safe(phone)}\n<b>Вопрос:</b> ${safe(message || 'Не указан')}\n\n<i>Демонстрационный сайт студии «ВебКлён»</i>`;

  try {
    const tg = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' })
    });
    const result = await tg.json();
    if (!tg.ok || !result.ok) {
      return { statusCode: 502, headers, body: JSON.stringify({ error: 'Telegram не принял заявку. Проверьте бота и Chat ID.' }) };
    }
    return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
  } catch {
    return { statusCode: 502, headers, body: JSON.stringify({ error: 'Не удалось связаться с Telegram. Попробуйте позже.' }) };
  }
};
