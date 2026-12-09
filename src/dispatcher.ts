import { respond } from "./responder.js";
import { getAccessToken } from "./qq/auth.js";

export async function qqDispatch(type: string, data: any) {
    switch (type) {
        case "C2C_MESSAGE_CREATE":
            await handleC2C(data);
            break;
        case "GROUP_AT_MESSAGE_CREATE":
            console.log("Group message received:", data);
            await handleGroup(data);
            break;
        default:
            console.log("Unhandled dispatch type:", type);
            break;
    }
}

async function handleC2C(data: { id: string, content: string, author: { user_openid: string } }) {
    // Handle C2C message
    const redata = await respond(data.content.trim(), { senderId: data.author.user_openid, type: "C2C" });
    if (redata) {
        const result = await fetch(`${process.env.QQ_API_BASE_URL}/v2/users/${data.author.user_openid}/messages`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `QQBot ${await getAccessToken()}`
            },
            body: JSON.stringify({
                msg_id: data.id,
                content: redata.text
            })
        });
        if (!result.ok) {
            console.error("Failed to send C2C message:", await result.text());
        }
    }
}

async function handleGroup(data: { id: string, content: string, group_openid: string, author: { member_openid: string } }) {
    // Handle group message
    const redata = await respond(data.content.trim(), { senderId: data.author.member_openid, type: "GROUP" });
    if (redata) {
        const result = await fetch(`${process.env.QQ_API_BASE_URL}/v2/groups/${data.group_openid}/messages`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `QQBot ${await getAccessToken()}`
            },
            body: JSON.stringify({
                msg_id: data.id,
                content: redata.text
            })
        });
        if (!result.ok) {
            console.error("Failed to send group message:", await result.text());
        }
    }
}
