import WebSocket from "ws";
import { getAccessToken } from "./auth.js";
import { qqDispatch } from "../dispatcher.js";

export async function connectGateway() {
    const token = await getAccessToken();
    const response = await fetch(
        `${process.env.QQ_API_BASE_URL}/gateway`, {
        headers: {
            Authorization: `QQBot ${token}`
        }
    });
    const data = await response.json();
    if (!response.ok || !data.url)
        throw new Error(JSON.stringify(data));
    const ws = new WebSocket(data.url);
    let seq: number | null = null;
    let heartbeat: NodeJS.Timeout | undefined;
    ws.on("open", () => {
        console.log("Connected to QQ Gateway");
    });
    ws.on("message", async raw => {
        const payload = JSON.parse(raw.toString());
        if (typeof(payload.s) === "number")
            seq = payload.s;
        switch (payload.op) {
            case 10: // Hello
                ws.send(JSON.stringify({
                    op: 2,
                    d: {
                        token: `QQBot ${token}`,
                        intents: 1<<25,
                        shard: [0, 1]
                    }
                }));
                heartbeat = setInterval(() => {
                    ws.send(JSON.stringify({
                        op: 1,
                        d: seq
                    }));
                }, payload.d.heartbeat_interval);
                break;
            case 0: // Dispatch
                console.log("Dispatch event received:", payload.t);
                qqDispatch(payload.t, payload.d);
                break;
            case 11: // Heartbeat ACK
                //console.log("Heartbeat acknowledged");
                break;
            default:
                console.log("Unhandled op code:", payload.op);
                break;
        }
    });
    ws.on("close", (code, reason) => {
        clearInterval(heartbeat);
        console.log(`Connection closed: ${code} - ${reason.toString()}`);
    });
    ws.on("error", (error) => {
        console.error("WebSocket error:", error);
    });
}
