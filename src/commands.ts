import { type MessageContext } from "./types.js";

export type CommandHandler = (
    args: string,
    context: MessageContext
) => Promise<{ text: string, context: MessageContext } | null>;

export const commands = new Map<string, CommandHandler>();

export function registerCommand(name: string, handler: CommandHandler) {
    commands.set(name, handler);
}
