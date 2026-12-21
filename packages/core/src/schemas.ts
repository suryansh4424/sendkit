//graceful error handling as we are working with agent

import { z } from "zod";

//user give this to us
export const telegramMessageInputSchema = z.object({
  chatId: z.string().min(1, "Chat ID is required"),
  message: z.string().min(1, "Message is required"),
});

export const telegramMessagOptionsSchema = telegramMessageInputSchema.extend({
  botToken: z.string().min(1, "Telegram bot token is required"),
});

//what we send to telegram (parse it and also give error in body)
export const telegramMessageRequestSchema = z.object({
    chat_id: z.string().min(1),
    text: z.string().min(1),
});

//parse and validate the response from telegram (we should get what is expected)
export const telegramMessageResponseSchema = z.object({
    ok: z.boolean(),
    result: z.object({
        message_id: z.number(),
    })
    .optional(),
    description: z.string().optional(),
});

//what we plan on returning from cli
export const telegramMessageOutputSchema = z.object({
    ok: z.literal(true),
    chatId: z.string(),
    messageId: z.number(),
})


//cool thing we can do with zod
export type TelegramMessageInput = z.infer<typeof telegramMessageInputSchema>;
export type TelegramMessageOptions = z.infer<typeof telegramMessagOptionsSchema>;
export type TelegramMessageOutput = z.infer<typeof telegramMessageOutputSchema>;