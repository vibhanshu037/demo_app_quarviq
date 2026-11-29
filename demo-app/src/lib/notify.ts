import { env } from "./env";
import { logger } from "./logger";

/**
 * Notifies the studio owner about demo activity. Telegram when configured,
 * structured log otherwise. Never throws - notifications must not break requests.
 */
export async function notifyOwner(message: string) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    // Notification bodies carry names/phones - never write them to server logs.
    logger.info({ event: "owner.notification", suppressed: true }, "Owner notification contains personal data - configure Telegram credentials to receive it; content is not logged.");
    return;
  }
  try {
    const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST", signal: AbortSignal.timeout(8000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: message }),
    });
    if (!response.ok) logger.warn({ event: "owner.notification.failed", status: response.status }, "Telegram notification failed");
  } catch (error) {
    logger.error({ event: "owner.notification.error", err: error }, "Telegram notification errored");
  }
}
