import { type MessageContext } from "./types.js";
import { commands } from "./commands.js";

export async function respond(
    text: string,
    context: MessageContext
): Promise<null | {
    text: string,
    context: MessageContext
}> {
    let retext = "";

    if (!text.startsWith("/"))
        return null;

    const match = text.match(/^\/(\S+)(?:\s+([\s\S]*))?$/);
    if (!(match && match[1]))
        return null;
    const command = match[1];
    const args = match[2] || "";
    const handler = commands.get(command);
    if (!handler)
        retext = `未知命令: ${command}`;
    else
        retext = (await handler(args, context))?.text || "";

    return {
        text: retext,
        context
    };
}
