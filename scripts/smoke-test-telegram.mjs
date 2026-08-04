import { deleteTelegramMessage, sendTopicMessage } from "../server/telegram.js";

let delivery = null;
try {
  delivery = await sendTopicMessage({
    text: "Техническая проверка доставки заявок с VPS. Сообщение будет удалено автоматически.",
    topicId: process.env.TELEGRAM_TRIP_TOPIC_ID,
  }, process.env);
  await deleteTelegramMessage(delivery.chatId, delivery.messageId, process.env);
  console.log("Telegram delivery and cleanup succeeded.");
} catch (error) {
  if (delivery) {
    try {
      await deleteTelegramMessage(delivery.chatId, delivery.messageId, process.env);
    } catch {
      // Preserve the original delivery or cleanup error.
    }
  }
  console.error("Telegram delivery smoke test failed.");
  process.exitCode = 1;
}
