import { Command } from "commander";
//import {sendTelegramMessage} from "sendkit-core/src/operations"; - not optimized way
import {sendTelegramMessage} from "sendkit-core"
import { z } from "zod";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";


//cli shouldnt need to know about the api endpoint and just as act of communcation layer
const program = new Command();
const configPath = join(homedir(), ".coonfig", "sendkit", "config.json");
const cliConfigSchema = z.object({
    telegramBotToken: z.string().min(1).optional(),
});

//write bot token from user argument to user machine
function writeTelegramBotToken(token: string){
    //set recursive to true so it will create both config and sendkit if any of those are missing
    mkdirSync(dirname(configPath), {recursive : true});
    // mode is very specific to unix for making file unreadble for anyone but for windows its not that secure but for this it will serve the purpose
    writeFileSync(configPath, `${JSON.stringify( { telegramBotToken: token}, null, 2)}\n`,{
        mode: 0o600,
    });
};

function getTelegramBotToken(){
    if(!existsSync(configPath)){
        throw new Error("Telegram bot token is required. Run `sendkit init`.");
    }
    //we are using zod to parse as if we just use JSON parse but then it will blindly allow config to be type any, zod parsing tells us what is in there 
    const config = cliConfigSchema.parse(JSON.parse(readFileSync(configPath, "utf8")));
    const token = config.telegramBotToken;

    if(!token){
        throw new Error("Telegram bot token is required. Run `sendkit init`.");
    }
    return token;
};

program
    .name("sendkit")
    .description("Sendkit CLI backed by sendkit-core");

//commander file auto transform it into camel-casing even though we are calling for telegramBotToken so --telegram-bot-token (gets fallged and converted using this)
program
    .command("init")
    .description("Configure Sendkit CLI local setting")
    .requiredOption("--telegram-bot-token <botToken>", "Telegram bot token")
    .action(async (options: {telegramBotToken: string}) => {
        writeTelegramBotToken(options.telegramBotToken);
        console.log(`Saved Sendkit CLI config to ${configPath}`);
    })

program
    .command("telegram")
    .description("Send a Telegram message")
    .argument("<chatId>","Telegram chat ID")
    .argument("<message>","Message text to send")
    .action(async (chatId: string , message: string) =>{
        const result = await sendTelegramMessage({
            botToken: getTelegramBotToken(),
            chatId,
            message,
    });

    console.log(JSON.stringify(result)); //changing it to JSON as agent works better with JSON and use less token
});

await program.parseAsync(process.argv).catch((error:unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
});

//completely removed the need of cli dependecy on token