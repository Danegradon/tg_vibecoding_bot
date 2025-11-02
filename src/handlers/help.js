module.exports = async (ctx) => {
  try {
    await ctx.reply(
      '📖 Доступные команды:\n\n' +
      '/start - приветственное сообщение\n' +
      '/help - показать эту справку\n\n' +
      '💬 Просто отправь мне текстовое сообщение, и я повторю его обратно.'
    );
  } catch (error) {
    console.error('Ошибка при отправке ответа /help:', error);
    throw error;
  }
};

