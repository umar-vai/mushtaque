/**
 * Polls the channel's public YouTube RSS feed (no API key, no quota). The bayan section is hand-picked
 * by the office, so new channel videos are stored as hidden DRAFTS: an editor publishes the ones they
 * want in Admin → বয়ান (or pastes any older video's link there). Nothing appears in the app on its own.
 */
export async function pollYouTube(env: Env): Promise<{ added: number }> {
  if (!env.YOUTUBE_CHANNEL_ID) return { added: 0 };
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${env.YOUTUBE_CHANNEL_ID}`);
  if (!res.ok) throw new Error(`youtube rss ${res.status}`);
  const entries = parseFeed(await res.text());
  let added = 0;
  for (const e of entries.filter(e => !e.short)) {
    const r = await env.DB.prepare(
      `INSERT INTO bayans (kind, title, youtube_id, published_at, status) VALUES ('video', ?, ?, ?, 'draft') ON CONFLICT(youtube_id) DO NOTHING`,
    ).bind(e.title, e.id, e.published ?? new Date().toISOString()).run();
    added += r.meta.changes ?? 0;
  }
  return { added };
}

/** Shorts are skipped: the bayan section is for full talks (the feed links them as /shorts/<id>). */
export function parseFeed(xml: string): { id: string; title: string; published: string | null; short: boolean }[] {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].flatMap(m => {
    const pick = (re: RegExp) => m[1].match(re)?.[1] ?? null;
    const id = pick(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    if (!id) return [];
    return [{ id, title: cleanTitle(decodeXml(pick(/<title>([^<]*)<\/title>/) ?? '')), published: pick(/<published>([^<]+)<\/published>/), short: /youtube\.com\/shorts\//.test(m[1]) }];
  });
}

/** Drops a trailing "| Dr. Mushtaq Ahmed" / "| ড. মুশতাক আহমাদ" segment: the app already says whose bayan it is. */
export function cleanTitle(t: string) {
  const parts = t.split('|').map(x => x.trim()).filter(Boolean);
  while (parts.length > 1 && /(mush?taq|মুশতাক)/i.test(parts[parts.length - 1])) parts.pop();
  return parts.join(' | ').replace(/\s{2,}/g, ' ').trim();
}

function decodeXml(s: string) {
  return s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

/**
 * Title + thumbnail for one video via YouTube's public oEmbed endpoint (no API key, no quota).
 * Fails for private/deleted videos and for videos whose owner disabled embedding: those could not play
 * in our player anyway, so the admin gets a clear message instead of a broken bayan.
 */
export async function youtubeMeta(id: string): Promise<{ ok: true; meta: { id: string; title: string; channel: string; thumbnail: string } } | { ok: false; error: 'not_found' | 'not_embeddable' | 'unavailable' }> {
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`;
  const res = await fetch(url, { headers: { 'accept-language': 'bn,en' } });
  if (res.status === 401 || res.status === 403) return { ok: false, error: 'not_embeddable' };
  if (res.status === 400 || res.status === 404) return { ok: false, error: 'not_found' };
  if (!res.ok) return { ok: false, error: 'unavailable' };
  const j = await res.json() as { title?: string; author_name?: string };
  return { ok: true, meta: { id, title: cleanTitle(j.title ?? ''), channel: j.author_name ?? '', thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` } };
}
