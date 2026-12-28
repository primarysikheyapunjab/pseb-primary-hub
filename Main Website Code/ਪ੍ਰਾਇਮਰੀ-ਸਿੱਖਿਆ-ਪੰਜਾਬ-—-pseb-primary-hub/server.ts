import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  YOUTUBE_CHANNEL_ID,
  YOUTUBE_CHANNEL_URL,
  YOUTUBE_RSS_URL,
  parseRss2JsonPayload,
  parseYouTubeAtomXml,
} from './src/utils/youtubeFeed.ts';
import type { VideoItem } from './src/types/app.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const CACHE_TTL_MS = 10 * 60 * 1000;

interface FeedCache {
  videos: VideoItem[];
  fetchedAt: number;
  source: 'youtube-rss' | 'rss2json' | 'empty';
}

let cache: FeedCache | null = null;

async function fetchWithTimeout(url: string, timeoutMs = 6500): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PSEBPrimaryHub/1.3)',
        Accept: 'application/atom+xml, application/xml, application/json, text/xml',
      },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function loadLatestYouTubeVideos(forceRefresh = false): Promise<FeedCache> {
  if (!forceRefresh && cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS && cache.videos.length > 0) {
    return cache;
  }

  // Primary: Official public YouTube Atom RSS feed (no API key required)
  try {
    const res = await fetchWithTimeout(YOUTUBE_RSS_URL, 5500);
    if (res.ok) {
      const xml = await res.text();
      const videos = parseYouTubeAtomXml(xml);
      if (videos.length > 0) {
        cache = { videos, fetchedAt: Date.now(), source: 'youtube-rss' };
        return cache;
      }
    }
  } catch {
    // Fall through to rss2json backup
  }

  // Secondary: Public RSS-to-JSON bridge for the same fixed official channel URL
  try {
    const bridgeUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(YOUTUBE_RSS_URL)}`;
    const res = await fetchWithTimeout(bridgeUrl, 6500);
    if (res.ok) {
      const json = (await res.json()) as { status?: string; items?: Record<string, unknown>[] };
      const videos = parseRss2JsonPayload(json as { status?: string; items?: Array<{ title?: string; pubDate?: string; link?: string; guid?: string; thumbnail?: string; description?: string }> });
      if (videos.length > 0) {
        cache = { videos, fetchedAt: Date.now(), source: 'rss2json' };
        return cache;
      }
    }
  } catch {
    // Serve stale cache if available
  }

  if (cache && cache.videos.length > 0) {
    return cache;
  }

  return { videos: [], fetchedAt: Date.now(), source: 'empty' };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  // Fixed read-only server proxy for official YouTube channel RSS feed (zero arbitrary URL input)
  app.get('/api/youtube/latest', async (req, res) => {
    try {
      const force = req.query.refresh === '1';
      const result = await loadLatestYouTubeVideos(force);
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.json({
        ok: result.videos.length > 0,
        channelId: YOUTUBE_CHANNEL_ID,
        channelUrl: YOUTUBE_CHANNEL_URL,
        source: result.source,
        updatedAt: new Date(result.fetchedAt).toISOString(),
        total: result.videos.length,
        videos: result.videos,
      });
    } catch {
      res.status(502).json({
        ok: false,
        channelId: YOUTUBE_CHANNEL_ID,
        channelUrl: YOUTUBE_CHANNEL_URL,
        source: 'empty',
        updatedAt: new Date().toISOString(),
        total: 0,
        videos: [],
        error: 'Failed to fetch YouTube channel feed',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PSEB Primary Hub server listening on http://localhost:${PORT}`);
  });
}

void startServer();
