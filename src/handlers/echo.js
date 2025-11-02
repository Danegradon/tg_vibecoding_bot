module.exports = async (ctx) => {
  try {
    const text = ctx.message?.text;
    if (text) {
      // Ограничиваем длину ответа, чтобы избежать проблем с большими сообщениями
      const echoText = text.length > 4000 ? text.substring(0, 4000) + '...' : text;
      await ctx.reply(`Эхо: ${echoText}`);
    }
  } catch (error) {
    console.error('Ошибка при отправке эхо:', error);
    throw error;
  }
};

