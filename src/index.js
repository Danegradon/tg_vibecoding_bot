const path = require('path');

const envPath = path.join(__dirname, '..', '.env');
const result = require('dotenv').config({ path: envPath });

if (result.error) {
  console.error('❌ Ошибка при загрузке .env:', result.error);
  process.exit(1);
}

const { Telegraf } = require('telegraf');

const BOT_TOKEN = process.env.BOT_TOKEN || result.parsed?.BOT_TOKEN;

if (!BOT_TOKEN) {
  console.error('❌ Ошибка: BOT_TOKEN не найден в .env файле');
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);

// Импортируем обработчики
const startHandler = require('./handlers/start');
const helpHandler = require('./handlers/help');
const echoHandler = require('./handlers/echo');

// Регистрируем команды
bot.command('start', async (ctx) => {
  console.log('📨 Получена команда /start от:', ctx.from?.username || ctx.from?.id);
  try {
    await startHandler(ctx);
    console.log('✅ Ответ /start отправлен');
  } catch (error) {
    console.error('❌ Ошибка в обработчике start:', error);
    try {
      await ctx.reply('⚠️ Произошла ошибка. Попробуйте еще раз.');
    } catch (replyError) {
      console.error('❌ Не удалось отправить сообщение об ошибке:', replyError);
    }
  }
});

bot.command('help', async (ctx) => {
  console.log('📨 Получена команда /help от:', ctx.from?.username || ctx.from?.id);
  try {
    await helpHandler(ctx);
    console.log('✅ Ответ /help отправлен');
  } catch (error) {
    console.error('❌ Ошибка в обработчике help:', error);
    try {
      await ctx.reply('⚠️ Произошла ошибка. Попробуйте еще раз.');
    } catch (replyError) {
      console.error('❌ Не удалось отправить сообщение об ошибке:', replyError);
    }
  }
});

// Обработчик текстовых сообщений (только не команды)
bot.on('text', async (ctx) => {
  // Пропускаем команды (они уже обрабатываются выше)
  if (ctx.message.text && ctx.message.text.startsWith('/')) {
    return;
  }
  
  console.log('📨 Получено текстовое сообщение от:', ctx.from?.username || ctx.from?.id);
  try {
    await echoHandler(ctx);
    console.log('✅ Эхо отправлено');
  } catch (error) {
    console.error('❌ Ошибка в обработчике echo:', error);
    try {
      await ctx.reply('⚠️ Не удалось обработать сообщение. Попробуйте еще раз.');
    } catch (replyError) {
      console.error('❌ Не удалось отправить сообщение об ошибке:', replyError);
    }
  }
});

// Обработчик для всех остальных типов сообщений (чтобы бот не падал)
bot.on('message', async (ctx) => {
  // Игнорируем текстовые сообщения (они уже обработаны выше)
  if (ctx.message.text) {
    return;
  }
  // Для медиа-файлов отправляем уведомление
  try {
    await ctx.reply('📎 Я обрабатываю только текстовые сообщения. Отправьте текст, пожалуйста.');
  } catch (error) {
    // Игнорируем ошибки при отправке ответа на медиа
    console.log('Медиа-сообщение получено, ответ не отправлен (ошибка):', error.message);
  }
});

// Обработка ошибок
bot.catch((err, ctx) => {
  console.error('❌ Ошибка в боте:', err);
  console.error('Контекст:', ctx.updateType, ctx.message?.message_id);
  
  // Пытаемся отправить сообщение об ошибке пользователю
  if (ctx && ctx.reply) {
    ctx.reply('⚠️ Произошла ошибка при обработке сообщения. Попробуйте еще раз.').catch(() => {});
  }
});

// Логика запуска
async function start() {
  try {
    // Удаляем возможный старый webhook
    await bot.telegram.deleteWebhook();
    console.log('✅ Webhook удален');
    
    // Запускаем polling
    await bot.launch({
      dropPendingUpdates: true // Игнорируем обновления, полученные до запуска
    });
    console.log('🚀 Бот запущен и готов к работе!');
    
    // Получаем информацию о боте для проверки
    const botInfo = await bot.telegram.getMe();
    console.log(`🤖 Бот: @${botInfo.username} (${botInfo.first_name})`);
    console.log('📊 Ожидание сообщений...');
    
    // Graceful shutdown
    process.once('SIGINT', () => {
      console.log('\n🛑 Получен SIGINT, останавливаем бота...');
      bot.stop('SIGINT');
    });
    
    process.once('SIGTERM', () => {
      console.log('\n🛑 Получен SIGTERM, останавливаем бота...');
      bot.stop('SIGTERM');
    });
  } catch (error) {
    console.error('❌ Ошибка при запуске бота:', error);
    process.exit(1);
  }
}

start();

