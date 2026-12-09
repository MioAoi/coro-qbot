import type { DCSFeed } from "./main.js";
import { formatMoneyFen } from "../lib/money.js";

export function formatAnnouncement(
    feed: DCSFeed
): string {
    if (feed.type === "enter") {
        const { time, username, nickname, inVenueCount } = feed.payload;
        return `[${formatTimeShanghai(time)}] ${sayUsername(username, nickname)} 进店了，店内人数 ${inVenueCount}`;
    }
    if (feed.type === "leave") {
        const { time, username, nickname, charge, inVenueCount } = feed.payload;
        return `[${formatTimeShanghai(time)}] ${sayUsername(username, nickname)} 离店了，扣费 ${formatMoneyFen(charge)}，店内人数 ${inVenueCount}`;
    }
    if (feed.type === "purchase") {
        const { time, username, nickname, goodsName, amount, total } = feed.payload;
        return `[${formatTimeShanghai(time)}] ${sayUsername(username, nickname)} 购买了 ${goodsName} \u00d7${amount}，共计 ${formatMoneyFen(total)}`;
    }
    return "";
}

function formatTimeShanghai(value: Date | string): string {
    return new Date(value).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" });
}

function sayUsername(username: string, nickname: string): string {
    return nickname + (username !== nickname ? " (" + username + ")" : "");
}
