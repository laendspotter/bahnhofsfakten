// Vercel Serverless Function — Proxy für db-vendo-client
// Umgeht CORS, wird von index.html via /api/departures?evaId=XYZ aufgerufen

import { createClient } from 'db-vendo-client';
import { profile as dbnavProfile } from 'db-vendo-client/p/dbnav/index.js';

const client = createClient(dbnavProfile, 'zufallsbahnhof/1.0');

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');

  const { evaId } = req.query;
  if (!evaId) {
    return res.status(400).json({ error: 'evaId fehlt' });
  }

  try {
    const departures = await client.departures(evaId, {
      duration: 30,
      results: 3,
      stopovers: false,
    });

    const result = departures.departures.map(d => ({
      line: d.line?.name || '?',
      direction: d.direction || '?',
      when: d.when || d.plannedWhen || null,
      delay: d.delay ?? null,
      platform: d.plannedPlatform || d.platform || null,
      cancelled: d.cancelled || false,
    }));

    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
