import { Command } from "commander";
//import {sendTelegramMessage} from "sendkit-core/src/operations"; - not optimized way
import {sendTelegramMessage} from "sendkit-core"

//cli shouldnt need to know about the api endpoint and just as act of communcation layer
const program = new Command();

program
    .name("sendkit")
    .description("Sendkit tutorial CLI")
    .command("telegram")
    .description("Send a Telegram message")
    .argument("<chatId>","Telegram chat ID")
    .argument("<message>","Message text to send")
    .action(async (chatId: string , message: string) =>{
        const token = process.env.TELEGRAM_BOT_TOKEN;

        if(!token){
            console.error("Missing TELEGRAM_BOT_TOKEN environment variable");
            process.exit(1); //we are stilldoing this even though we are parsing it already but fpr process.exit we keep this
        }

        if(!chatId){
            console.log("Missing Telegram chat ID");
            process.exit(1); //we can send it into sendkit core as it is not being used by cli
        }

        if(!message){
            console.log("Missing Telegram message text");
            process.exit(1);
        }

        // we dont need to write api endpoint anymore which is prone to error
        try{
            const result = await sendTelegramMessage({
                botToken: token,
                chatId,
                message,
            });
            console.log(`Sent Telegram message to chat ${result.chatId}.`);
            console.log(`Telegram message ID: ${result.messageId}`);
        } catch(error){
           const detail = error instanceof Error ? error.message : String(error);
              console.error(`Telegram API request failed: ${detail}`);
              process.exit(1);
        }
    });

program.parseAsync(process.argv);