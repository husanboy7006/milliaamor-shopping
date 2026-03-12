import https from 'https';

const TOKEN = '8715203155:AAEGw2UBoiKUr69xLEvnY6tCI3AXonA_Jls';
const WEB_APP_URL = 'https://frontend-murex-ten-80.vercel.app';
const GROUP_ID = '-1003846787417';

function sendMessage(chatId, text, options = {}) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      chat_id: chatId,
      text: text,
      parse_mode: options.parse_mode || undefined,
      reply_markup: options.reply_markup || undefined
    });

    const req = https.request({
      hostname: 'api.telegram.org',
      path: `/bot${TOKEN}/sendMessage`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).send('Bot is active. Use POST to communicate.');
  }

  try {
    console.log('Incoming update:', JSON.stringify(req.body));
    const msg = req.body?.message;
    if (!msg) return res.status(200).send('OK');

    const chatId = msg.chat.id;

    // /start komandasi
    if (msg.text === '/start') {
      await sendMessage(chatId, "Assalomu alaykum! MILLIA AMOR do'konimizga xush kelibsiz. 🛍 Tugmani bosib do'konni ochishingiz mumkin.", {
        reply_markup: {
          inline_keyboard: [
            [{ text: "🛍 Do'konni ochish", web_app: { url: WEB_APP_URL } }]
          ],
          keyboard: [
            [{ text: "🛍 Do'konni ochish", web_app: { url: WEB_APP_URL } }]
          ],
          resize_keyboard: true
        }
      });
    }

    // Web App dan kelgan buyurtma
    if (msg.web_app_data?.data) {
      console.log('web_app_data raw:', msg.web_app_data.data);
      const data = JSON.parse(msg.web_app_data.data);

      const itemsText = data.items.map(item =>
        `📦 <b>${item.title}</b> x${item.qty} = ${(item.price * item.qty).toLocaleString()} UZS`
      ).join('\n');

      const orderMessage =
        `🛍 <b>YANGI BUYURTMA!</b>\n\n` +
        `👤 <b>Mijoz:</b> ${msg.from.first_name} ${msg.from.last_name || ''}\n` +
        `🆔 <b>ID:</b> <code>${msg.from.id}</code>\n` +
        `🔗 <b>Username:</b> ${msg.from.username ? '@' + msg.from.username : 'Mavjud emas'}\n\n` +
        `📝 <b>Mahsulotlar:</b>\n${itemsText}\n\n` +
        `💰 <b>JAMI:</b> <b>${data.totalPrice.toLocaleString()} UZS</b>\n` +
        `🕙 <b>Vaqt:</b> ${new Date().toLocaleString('uz-UZ')}`;

      // Mijozga batafsil tasdiqlash xabari
      const customerConfirmation = `Yangi buyurtma qabul qilindi! 🎉\n\n` +
                                    `Buyurtmachi: ${msg.from.first_name} ${msg.from.last_name || ''}\n` +
                                    `Username: ${msg.from.username ? '@' + msg.from.username : 'Mavjud emas'}\n\n` +
                                    `Quyidagi mahsulotlar tanlandi:\n${itemsText}\n\n` +
                                    `Jami: <b>${data.totalPrice.toLocaleString()} UZS</b>\n\n` +
                                    `Menedjer tez orada siz bilan bog'lanadi!`;

      await sendMessage(chatId, customerConfirmation, { parse_mode: 'HTML' });
      await sendMessage(GROUP_ID, orderMessage, { parse_mode: 'HTML' });
    }
  } catch (error) {
    console.error('Bot error:', error.message);
  }

  return res.status(200).send('OK');
}
