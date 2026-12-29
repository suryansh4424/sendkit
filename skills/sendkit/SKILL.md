---
name: sendkit
description: Use Sendkit to send Telegram messages from agents through the Sendkit MCP tool or the CLI fallback. Use when a user asks to send a Telegram message, use Sendkit, interact with the Sendkit toolset, verify Sendkit manually, or choose between Sendkit MCP and CLI workflows. Also use it when the user wants a notification or update pushed to a Telegram chat, even if they don't mention Sendkit.
---

# Sendkit

Sendkit sends plain-text Telegram messages through a Telegram bot. It has two front ends:

| Front end | Package | Where the bot token comes from |
| --- | --- | --- |
| MCP server (`telegram` tool) | `@elliot_4424/sendkit-mcp` | `TELEGRAM_BOT_TOKEN` in the MCP client's environment |
| CLI (`sendkit telegram`) | `@elliot_4424/sendkit` | Config file written by `sendkit init` |

The two are configured separately, so one can work while the other doesn't.

## Choosing MCP or CLI

1. **Use the MCP tool** if a Sendkit `telegram` tool is available (often named `mcp__sendkit__telegram`). It needs no shell, and the token never appears in a command. If the tool is deferred, load it first.
2. **Fall back to the CLI** if the tool is missing or the server fails to connect.
3. **Follow the user's choice** if they ask for one, such as when verifying the CLI by hand.

Tell the user when you fall back, so they know the MCP setup needs attention.

## Before sending

You need two values:

- **`chatId`**: the target Telegram chat, passed as a string. Ask for it if the user hasn't given one and it isn't already established; don't guess, because a wrong ID sends the message to someone else.
- **`message`**: the text. Send the user's wording exactly. If they ask you to write it, keep it short.

A request to send a message covers one send to that chat. Sent messages can't be recalled through Sendkit.

## Send with MCP

Call the `telegram` tool:

```json
{ "chatId": "123456789", "message": "Build finished successfully" }
```

## Send with the CLI

```bash
bunx @elliot_4424/sendkit telegram "123456789" "Build finished successfully"
```

Quote both arguments. Group chat IDs are negative, so put `--` before them to stop the ID being read as an option:

```bash
bunx @elliot_4424/sendkit telegram -- "-1001234567890" "Deploy complete"
```

Success prints JSON:

```json
{ "ok": true, "chatId": "123456789", "messageId": 42 }
```

Report the `messageId` to the user as confirmation. Failures print an error to stderr and exit with code 1.

## Set up the token

The bot token comes from [@BotFather](https://t.me/BotFather). It is a secret, so ask the user to run setup or edit the config themselves instead of pasting the token into chat, and never print it or commit it.

**CLI**, run once by the user:

```bash
bunx @elliot_4424/sendkit init --telegram-bot-token "<BOT_TOKEN>"
```

This saves the token to `~/.coonfig/sendkit/config.json`.

**MCP**, in the client's config (for example `.mcp.json`), then reconnect the server:

```json
{
  "mcpServers": {
    "sendkit": {
      "type": "stdio",
      "command": "bunx",
      "args": ["-y", "@elliot_4424/sendkit-mcp"],
      "env": { "TELEGRAM_BOT_TOKEN": "<BOT_TOKEN>" }
    }
  }
}
```

A config file holding a real token should be listed in `.gitignore`.

## Verify manually

1. Run `bunx @elliot_4424/sendkit --help`; it should list `init` and `telegram`. This checks installation only, not the token.
2. With the user's approval and their chat ID, send a short test message through the CLI or MCP tool.
3. Confirm the result has `"ok": true` and a `messageId`, and that the message arrived in Telegram.

To check the MCP server, confirm the client shows `sendkit` as connected and exposes the `telegram` tool. A connected server can still have a missing token, which only shows up on the first send.

## Troubleshooting

| Error | Cause and fix |
| --- | --- |
| `Telegram bot token is required. Run \`sendkit init\`.` | CLI is not configured. Run `init`. |
| `TELEGRAM_BOT_TOKEN is required...` | Add it to the MCP server's `env` and reconnect. |
| `Unauthorized` | The token is wrong or revoked. Get a current one from BotFather. |
| `Bad Request: chat not found` | Check the chat ID. The recipient must have messaged the bot first, or the bot must be in the group. |
| `Forbidden: bot was blocked by the user` | The recipient has to unblock the bot. |

If a send fails with a network error or timeout, the message may still have been delivered. Ask the user to check the chat before retrying, to avoid duplicates.

## Limits

Sendkit only sends text to Telegram. It doesn't read messages, list chats, send files, or apply formatting. Telegram rejects messages over 4096 characters, so shorten or split long ones.
