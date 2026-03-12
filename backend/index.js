require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const express = require('express');
const cors = require('cors');

const token = process.env.TELEGRAM_BOT_TOKEN;
const webAppUrl = process.env.WEB_APP_URL || 'https://example.com'; 

// Polling mode for the bot
const bot = new TelegramBot(token, { polling: true });
const app = express();

app.use(express.json());
app.use(cors());

// Handle /start command
bot.onText(/\/start/, (msg) => {
  console.log(`New message from Chat ID: ${msg.chat.id} (${msg.chat.title || 'Private Chat'})`);
  const chatId = msg.chat.id;
  
  bot.sendMessage(chatId, "Assalomu alaykum! Ayollar tungi kiyimlari (Penuar) do'konimizga xush kelibsiz. Tugmani bosib do'konni oching:", {
    reply_markup: {
      inline_keyboard: [
        [{ text: "🛍 Do'konni ochish", web_app: { url: webAppUrl } }]
      ],
      keyboard: [
        [{ text: "🛍 Do'konni ochish (Menyu)", web_app: { url: webAppUrl } }]
      ],
      resize_keyboard: true
    }
  });
});

// Log any incoming message (helpful for finding Group ID)
bot.on('message', (msg) => {
  console.log('--- NEW MESSAGE RECEIVED ---');
  console.log(`Chat ID: ${msg.chat.id}`);
  console.log(`Chat Type: ${msg.chat.type}`);
  console.log(`Chat Title: ${msg.chat.title || 'N/A'}`);
  console.log(`From: ${msg.from.first_name} (@${msg.from.username || 'no_username'})`);
  console.log(`Text: ${msg.text || '[No text]'}`);
  console.log('---------------------------');
});

// Handle data from Web App
bot.on('message', async (msg) => {
  if (msg.web_app_data?.data) {
    try {
      const data = JSON.parse(msg.web_app_data.data);
      const groupId = '-1003846787417'; // To'g'ri gruppa ID si topildi!
      
      const itemsText = data.items.map(item => `📦 <b>${item.title}</b> x${item.qty} = ${(item.price * item.qty).toLocaleString()} UZS`).join('\n');
      
      const orderMessage = `🛍 <b>YANGI BUYURTMA!</b>\n\n` +
                          `👤 <b>Mijoz:</b> ${msg.from.first_name} ${msg.from.last_name || ''}\n` +
                          `🆔 <b>ID:</b> <code>${msg.from.id}</code>\n` +
                          `🔗 <b>Username:</b> ${msg.from.username ? '@' + msg.from.username : 'Mavjud emas'}\n\n` +
                          `📝 <b>Mahsulotlar:</b>\n${itemsText}\n\n` +
                          `💰 <b>JAMI:</b> <b>${data.totalPrice.toLocaleString()} UZS</b>\n` +
                          `🕙 <b>Vaqt:</b> ${new Date().toLocaleString('uz-UZ')}`;
      
      // 1. Mijozning o'ziga tasdiqlash xabari
      await bot.sendMessage(msg.chat.id, `Rahmat! Buyurtmangiz qabul qilindi. 🎉\n\nJami: ${data.totalPrice.toLocaleString()} UZS\nTez orada bog'lanamiz.`);
      
      // 2. Gruppaga to'liq ma'lumotni yuborish
      await bot.sendMessage(groupId, orderMessage, { parse_mode: 'HTML' });
      
    } catch (e) {
      console.error('Order processing error:', e);
      bot.sendMessage(msg.chat.id, "Xatolik yuz berdi. Iltimos qayta urinib ko'ring.");
    }
  }
});

app.get('/health', (req, res) => {
  res.send('Bot is running...');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
