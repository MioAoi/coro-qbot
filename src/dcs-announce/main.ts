import { setTimeout as sleep } from "node:timers/promises";
import { formatAnnouncement } from "./formatter.js";
import { getAccessToken } from "../qq/auth.js";

let lastFeedId = 0;

export async function announcementLoop() {
    while (true) {
        try {
            const feeds = await getFeeds();
            if (feeds.length > 0) {
                await announceMany(feeds);
            }
        } catch (e) {
            console.error(e);
        }
        await sleep(44_000);
    }
}

export interface DCSFeed {
    id: number;
    createdAt: string;
    category: string;
    type: string;
    payload: any;
}

async function getFeeds() {
    const params = new URLSearchParams({
        after: String(lastFeedId),
        since: (new Date(Date.now() - 300_000)).toISOString(),
        key: process.env.DCS_BOT_KEY!
    });
    const response = await fetch(`${process.env.DCS_API_BASE_URL}/feeds?${params.toString()}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch feeds: ${response.status} ${response.statusText}`);
    }
    const feeds = await response.json();
    console.log("Fetched feeds:", feeds);
    if (Array.isArray(feeds) && feeds.length > 0) {
        lastFeedId = feeds[feeds.length - 1].id;
    }
    return feeds;
}

async function announceMany(feeds: DCSFeed[]) {
    const result = await fetch(`${process.env.QQ_API_BASE_URL}/v2/groups/${process.env.DCS_QQGROUP_ID}/messages`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `QQBot ${await getAccessToken()}`
        },
        body: JSON.stringify({
            content: feeds.map(formatAnnouncement).join("\n")
        })
    });
    if (!result.ok) {
        console.error("Failed to send announcement:", await result.text());
    }
}


async function announce(feed: DCSFeed) {
    const result = await fetch(`${process.env.QQ_API_BASE_URL}/v2/groups/${process.env.DCS_QQGROUP_ID}/messages`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `QQBot ${await getAccessToken()}`
        },
        body: JSON.stringify({
            content: formatAnnouncement(feed)
        })
    });
    if (!result.ok) {
        console.error("Failed to send announcement:", await result.text());
    }
}
