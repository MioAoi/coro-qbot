import "dotenv/config";
let token: string;
let expiresAt = 0;

export async function getAccessToken(): Promise<string> {
    if (token && Date.now() < expiresAt)
        return token;
    const response = await fetch(
        "https://api.bot.qq.com/app/getAppAccessToken", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            appId: process.env.QQ_APP_ID,
            clientSecret: process.env.QQ_APP_SECRET
        })
    });
    const data = await response.json();
    if (!response.ok || !data.access_token)
        throw new Error(JSON.stringify(data));
    token = data.access_token;
    expiresAt = Date.now() + data.expires_in * 1000 - 60000;
    return token;
}
