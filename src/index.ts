import { registerCommand } from "./commands.js";
registerCommand("ping", async (args, context) => {
    return {
        text: "pong",
        context
    };
});

import { connectGateway } from "./qq/gateway.js";
import { setTimeout as sleep } from "node:timers/promises";
import { announcementLoop } from "./dcs-announce/main.js";
while (true) {
    try {
        await connectGateway();
        break;
    } catch (e) {
        console.error(e);
        await sleep(5000);
    }
}

void announcementLoop();
