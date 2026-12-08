// One-off: import the channel's older videos (the RSS cron only sees the newest 15) as bayans.
// Uses the official YouTube Data API v3 (≈100 quota units for ~2,400 uploads; free daily quota is 10,000).
// Shorts and clips (≤ 3 min) are skipped: the bayan section is for full talks.
// Idempotent (ON CONFLICT(youtube_id) DO NOTHING), so running it again or alongside the cron is safe.
//
// Usage (key from Google Cloud → APIs & Services → Credentials → API key, with "YouTube Data API v3" enabled):
//   YOUTUBE_API_KEY=... node tools/migrate/backfill-youtube.mjs > _private/youtube-backfill.sql
//   cd apps/api && npx wrangler d1 execute DB --remote --file ../../_private/youtube-backfill.sql
// Never commit the key or the SQL (repo is public).

const KEY = process.env.YOUTUBE_API_KEY;
const CHANNEL = process.env.YOUTUBE_CHANNEL_ID ?? 'UCcJCKagn8EDWru7lk19H_Vg'; // youtube.com/@DrMushtaque
const MIN_SEC = Number(process.env.MIN_SEC ?? 181);
if (!KEY) { console.error('Set YOUTUBE_API_KEY'); process.exit(1); }

const api = async (path, params) => {
  const u = new URL(`https://www.googleapis.com/youtube/v3/${path}`);
  for (const [k, v] of Object.entries({ ...params, key: KEY })) u.searchParams.set(k, v);
  const r = await fetch(u);
  if (!r.ok) throw new Error(`${path} ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r.json();
};

/** ISO-8601 duration (PT1H2M3S) → seconds. */
export const isoSec = d => {
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(d ?? '');
  return m ? (+(m[1] ?? 0)) * 86400 + (+(m[2] ?? 0)) * 3600 + (+(m[3] ?? 0)) * 60 + (+(m[4] ?? 0)) : 0;
};

// Same rule as apps/api/src/youtube.ts cleanTitle.
const cleanTitle = t => {
  const parts = t.split('|').map(x => x.trim()).filter(Boolean);
  while (parts.length > 1 && /(mush?taq|মুশতাক)/i.test(parts[parts.length - 1])) parts.pop();
  return parts.join(' | ').replace(/\s{2,}/g, ' ').trim();
};
const q = v => (v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`);

const ch = await api('channels', { part: 'contentDetails', id: CHANNEL });
const uploads = ch.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
if (!uploads) throw new Error('uploads playlist not found');

const ids = [];
for (let page; ;) {
  const r = await api('playlistItems', { part: 'contentDetails', playlistId: uploads, maxResults: '50', ...(page ? { pageToken: page } : {}) });
  ids.push(...r.items.map(i => i.contentDetails.videoId));
  if (!(page = r.nextPageToken)) break;
}

const out = [];
let kept = 0, skipped = 0;
for (let i = 0; i < ids.length; i += 50) {
  const r = await api('videos', { part: 'snippet,contentDetails,status,liveStreamingDetails', id: ids.slice(i, i + 50).join(',') });
  for (const v of r.items) {
    const sec = isoSec(v.contentDetails.duration);
    const live = v.snippet.liveBroadcastContent; // 'none' | 'live' | 'upcoming'
    if (v.status.privacyStatus !== 'public' || live !== 'none' || sec < MIN_SEC) { skipped++; continue; }
    const published = v.liveStreamingDetails?.actualStartTime ?? v.snippet.publishedAt;
    out.push(`INSERT INTO bayans (kind, title, youtube_id, duration_sec, published_at) VALUES ('video', ${q(cleanTitle(v.snippet.title))}, ${q(v.id)}, ${sec}, ${q(published)}) ON CONFLICT(youtube_id) DO UPDATE SET duration_sec = COALESCE(bayans.duration_sec, excluded.duration_sec);`);
    kept++;
  }
}
console.error(`uploads: ${ids.length} · importing ${kept} full videos · skipped ${skipped} (shorts/clips ≤ ${MIN_SEC - 1}s, private, live/upcoming)`);
process.stdout.write(out.join('\n') + '\n');
