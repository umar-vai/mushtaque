/**
 * Polls the channel's public YouTube RSS feed (no API key, no quota) and stores new videos
 * as bayans. Push notifications for new rows are wired in Phase 4.
 */
export async function pollYouTube(env: Env): Promise<{ added: number }> {
  if (!env.YOUTUBE_CHANNEL_ID) return { added: 0 };
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${env.YOUTUBE_CHANNEL_ID}`);
  if (!res.ok) throw new Error(`youtube rss ${res.status}`);
  const entries = parseFeed(await res.text());
  let added = 0;
  for (const e of entries) {
    const r = await env.DB.prepare(
      `INSERT INTO bayans (kind, title, youtube_id, published_at) VALUES ('video', ?, ?, ?) ON CONFLICT(youtube_id) DO NOTHING`,
    ).bind(e.title, e.id, e.published ?? new Date().toISOString()).run();
    added += r.meta.changes ?? 0;
  }
  return { added };
}

export function parseFeed(xml: string): { id: string; title: string; published: string | null }[] {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].flatMap(m => {
    const pick = (re: RegExp) => m[1].match(re)?.[1] ?? null;
    const id = pick(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    if (!id) return [];
    return [{ id, title: decodeXml(pick(/<title>([^<]*)<\/title>/) ?? ''), published: pick(/<published>([^<]+)<\/published>/) }];
  });
}

function decodeXml(s: string) {
  return s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}
