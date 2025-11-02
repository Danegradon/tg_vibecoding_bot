module.exports = async (ctx) => {
  try {
    await ctx.reply(
      '👋 Привет! Я простой эхо-бот.\n\n' +
      'Отправь мне любое текстовое сообщение, и я повторю его обратно.\n\n' +
      'Используй /help для просмотра доступных команд.'
    );
  } catch (error) {
    console.error('Ошибка при отправке ответа /start:', error);
    throw error;
  }
};

