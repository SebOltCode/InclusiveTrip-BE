import { Router } from 'express';
import axios from 'axios';
import { parseStringPromise } from 'xml2js';

const rssFeedRouter = Router();

const FEED_URL = 'https://www.barrierefrei-aufgerollt.at/feed/';
const CACHE_TTL_MS = 15 * 60 * 1000;

let cache = { items: null, fetchedAt: 0 };
let pendingFetch = null;

const fetchFeed = async () => {
    const response = await axios.get(FEED_URL, {
        timeout: 10000,
        maxContentLength: 5 * 1024 * 1024,
        responseType: 'text',
    });
    const result = await parseStringPromise(response.data);
    return (result.rss.channel[0].item || []).map(item => ({
        title: item.title?.[0] ?? '',
        link: item.link?.[0] ?? '',
        description: item.description?.[0] ?? '',
        pubDate: item.pubDate?.[0] ?? null,
        author: item['dc:creator']?.[0] ?? null,
    }));
};

// The feed is cached, so the home page doesn't wait for (and hammer) the third-party site on every visit.
// Parallel requests share one fetch; if the feed is down, the last good copy is served.
const getFeed = async () => {
    if (cache.items && Date.now() - cache.fetchedAt < CACHE_TTL_MS) return cache.items;
    pendingFetch ??= fetchFeed()
        .then((items) => {
            cache = { items, fetchedAt: Date.now() };
            return items;
        })
        .finally(() => {
            pendingFetch = null;
        });
    try {
        return await pendingFetch;
    } catch (error) {
        if (cache.items) {
            console.error('RSS feed refresh failed, serving cached copy:', error.message);
            return cache.items;
        }
        throw error;
    }
};

rssFeedRouter.get('/rss-feed', async (req, res) => {
    try {
        const feed = await getFeed();
        res.set('Cache-Control', 'public, max-age=300');
        res.json({ feed });
    } catch (error) {
        console.error('Fehler beim Abrufen des RSS-Feeds:', error.message);
        res.status(502).json({ message: 'Fehler beim Abrufen des RSS-Feeds' });
    }
});

export default rssFeedRouter;
