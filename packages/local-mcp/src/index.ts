import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
//handels business logic -
import { telegramMessageInputSchema, sendTelegramMessage } from "sendkit-core";


//this is how we can create a local mcp server to register tools and make them available for agents to use
const server = new McpServer({
    name: "sendkit-local",
    version: "1.0.0",
});

function getTelegramBotToken(){
    const token = process.env.TELEGRAM_BOT_TOKEN; //this is actually going to read where ever we define the configuration

    if(!token){
        throw new Error("TELEGRAM_BOT_TOKEN is required. Configure it in MCP client environment.");
    }

    return token;
}

//this is how agents can invoke tools using mcp (nice thing to learn)
server.registerTool(
    "telegram",
    {
        title: "Telegram",
        description: "Send messages to Telegram",
        inputSchema: telegramMessageInputSchema.shape, //parameters
    },
    async (input) => {
        const result = await sendTelegramMessage({
            ...input,
            botToken: getTelegramBotToken(),
        });

        return {
            content: [
                {
                    type: "text",
                    text: `Sent Telegram message ${result.messageId} to chat ${result.chatId}.`, 
                }
            ],
            structuredContent: result, //2nd property return raw result without structured content
        };
    },
);

const transport = new StdioServerTransport();
server.connect(transport);