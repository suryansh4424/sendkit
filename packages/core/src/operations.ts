import{
    telegramMessageOutputSchema,
    telegramMessageRequestSchema,
    telegramMessageResponseSchema,
    telegramMessagOptionsSchema,
    type TelegramMessageOptions,
    type TelegramMessageOutput,
}from "./schemas";

//validate input and output with zod
//not blindly trusting the user input and also the response from telegram
//safely we can use for all environments (cli, sdk, agent) and also for testing
export async function sendTelegramMessage(
    input: TelegramMessageOptions,
): Promise<TelegramMessageOutput> {
//define o/p later
    const parsedInput = telegramMessagOptionsSchema.parse(input);
    const requestBody = telegramMessageRequestSchema.parse({
        chat_id: parsedInput.chatId,
        text: parsedInput.message,
    });

    const response = await fetch(
    `https://api.telegram.org/bot${parsedInput.botToken}/sendMessage`,
    {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        //getting rid of strinfy from index.ts and moving it here to validate the request body with zod
        body: await Response.json(requestBody).text(),
    },
    );
    //gauranteeing the existince
    const data = telegramMessageResponseSchema.parse(await response.json());

    if(!response.ok || !data.ok || !data.result){
        throw new Error(data.description ?? "Telegram message request failed");
    }

    //strictly validated
    return telegramMessageOutputSchema.parse({
        ok: true,
        chatId: parsedInput.chatId,
        messageId: data.result.message_id,
    });
};