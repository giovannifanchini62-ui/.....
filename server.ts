import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);

type LegendarySkinId =
  | 'maestro_sovereign'
  | 'rush_e_sovereign'
  | 'moonlight_phantom'
  | 'cathedral_gold'
  | 'crimson_rose'
  | 'clockwork_archon'
  | 'chopin_nocturne'
  | 'inferno_toccata'
  | 'glacier_requiem'
  | 'emerald_baroque'
  | 'violet_organ'
  | 'celestial_symphony';

interface LegendaryProduct {
  id: LegendarySkinId;
  name: string;
  description: string;
  unitAmountCents: number;
  priceLabel: string;
}

const LEGENDARY_SKINS: Record<LegendarySkinId, LegendaryProduct> = {
  maestro_sovereign: {
    id: 'maestro_sovereign',
    name: 'Maestro Souverain — Skin Exclusif Légendaire',
    description:
      "Ailes célestes d'obsidienne, halo orbital doré, couronne royale et regard prisme cyan & or — compatible Cube, Vaisseau et Vague.",
    unitAmountCents: 199,
    priceLabel: '1,99 €',
  },
  rush_e_sovereign: {
    id: 'rush_e_sovereign',
    name: 'Virtuose Rush E — Skin Exclusif Légendaire',
    description:
      'Visière piano-OLED ardente, ailes éclair cramoisi & or, couronne acérée et glyphe E incandescent — compatible Cube, Vaisseau et Vague.',
    unitAmountCents: 199,
    priceLabel: '1,99 €',
  },
  moonlight_phantom: {
    id: 'moonlight_phantom',
    name: 'Spectre Sélène — Skin Exclusif',
    description:
      'Obsidienne nocturne, halo de pleine lune nacrée et croissants argentés en lévitation — compatible Cube, Vaisseau et Vague.',
    unitAmountCents: 199,
    priceLabel: '1,99 €',
  },
  cathedral_gold: {
    id: 'cathedral_gold',
    name: "Cathédrale d'Or — Skin Exclusif",
    description:
      "Cube d'obsidienne pure ciselé d'or incandescent, ogive gothique et portées flottantes — compatible Cube, Vaisseau et Vague.",
    unitAmountCents: 199,
    priceLabel: '1,99 €',
  },
  crimson_rose: {
    id: 'crimson_rose',
    name: 'Rose Écarlate — Skin Exclusif',
    description:
      "Velours carmin sombre, cœur d'épines lumineux et pétales de rose tournoyant — compatible Cube, Vaisseau et Vague.",
    unitAmountCents: 199,
    priceLabel: '1,99 €',
  },
  clockwork_archon: {
    id: 'clockwork_archon',
    name: 'Horloger Astral — Skin Exclusif',
    description:
      "Bronze antique forgé et laiton doré avec engrenages d'horlogerie contrarotatifs — compatible Cube, Vaisseau et Vague.",
    unitAmountCents: 199,
    priceLabel: '1,99 €',
  },
  chopin_nocturne: {
    id: 'chopin_nocturne',
    name: "Nocturne d'Ébène — Skin Exclusif",
    description:
      "Indigo de minuit, visière clavier de piano nacré et constellation d'étoiles argentées — compatible Cube, Vaisseau et Vague.",
    unitAmountCents: 199,
    priceLabel: '1,99 €',
  },
  inferno_toccata: {
    id: 'inferno_toccata',
    name: 'Toccata Infernale — Skin Exclusif',
    description:
      'Cœur de magma charbon, failles incandescentes, couronne ardente et ailes de braise — compatible Cube, Vaisseau et Vague.',
    unitAmountCents: 249,
    priceLabel: '2,49 €',
  },
  glacier_requiem: {
    id: 'glacier_requiem',
    name: 'Requiem Boréal — Skin Exclusif',
    description:
      'Givre abyssal sculpté en cristal cyan, couronne de diamant et éclats boréaux en orbite — compatible Cube, Vaisseau et Vague.',
    unitAmountCents: 249,
    priceLabel: '2,49 €',
  },
  emerald_baroque: {
    id: 'emerald_baroque',
    name: "Baroque d'Émeraude — Skin Exclusif",
    description:
      'Émeraude royale cerclée de filigrane doré avec ailes harmoniques lumineuses — compatible Cube, Vaisseau et Vague.',
    unitAmountCents: 249,
    priceLabel: '2,49 €',
  },
  violet_organ: {
    id: 'violet_organ',
    name: 'Orgue Impérial — Skin Exclusif',
    description:
      "Améthyste de cathédrale, prisme de vitrail illuminé et tuyaux d'orgue dorés — compatible Cube, Vaisseau et Vague.",
    unitAmountCents: 249,
    priceLabel: '2,49 €',
  },
  celestial_symphony: {
    id: 'celestial_symphony',
    name: 'Symphonie Céleste — Skin Exclusif Suprême',
    description:
      'Édition suprême astral or blanc : double halo solaire, ailes lumineuses et aura radiante — compatible Cube, Vaisseau et Vague.',
    unitAmountCents: 299,
    priceLabel: '2,99 €',
  },
};

function isValidSkinId(raw: unknown): raw is LegendarySkinId {
  return typeof raw === 'string' && Object.prototype.hasOwnProperty.call(LEGENDARY_SKINS, raw);
}

function getStripeKey(): string | null {
  const key = (process.env.STRIPE_SECRET_KEY || '').trim();
  if (!key || !key.startsWith('sk_')) return null;
  return key;
}

interface StripeApiError {
  error?: { message?: string };
}

function getBaseUrl(req: express.Request): string {
  const configured = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (configured && /^https?:\/\//i.test(configured)) return configured;
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`).split(',')[0].trim();
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/payments/status', (_req, res) => {
    res.json({
      configured: Boolean(getStripeKey()),
      priceLabel: '1,99 €',
      products: Object.values(LEGENDARY_SKINS).map((p) => ({
        id: p.id,
        name: p.name,
        priceLabel: p.priceLabel,
      })),
    });
  });

  app.post('/api/payments/create-checkout-session', async (req, res) => {
    const stripeKey = getStripeKey();
    if (!stripeKey) {
      res.status(503).json({
        configured: false,
        error:
          "La clé Stripe (STRIPE_SECRET_KEY) n'est pas encore configurée dans les secrets du serveur. Ajoute-la pour activer le paiement réel par carte (1,99 €).",
      });
      return;
    }

    const requestedSkin = req.body?.skinId ?? 'maestro_sovereign';
    if (!isValidSkinId(requestedSkin)) {
      res.status(400).json({ configured: true, error: 'Skin demandé invalide.' });
      return;
    }
    const product = LEGENDARY_SKINS[requestedSkin];

    try {
      const baseUrl = getBaseUrl(req);
      const body = new URLSearchParams({
        mode: 'payment',
        'line_items[0][price_data][currency]': 'eur',
        'line_items[0][price_data][product_data][name]': product.name,
        'line_items[0][price_data][product_data][description]': product.description,
        'line_items[0][price_data][unit_amount]': String(product.unitAmountCents),
        'line_items[0][quantity]': '1',
        'metadata[skinId]': product.id,
        success_url: `${baseUrl}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/?checkout=cancel`,
      });

      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      });
      const data = (await stripeRes.json()) as { id?: string; url?: string } & StripeApiError;
      if (!stripeRes.ok || !data.id) {
        res.status(stripeRes.status >= 400 ? stripeRes.status : 500).json({
          configured: true,
          error: data.error?.message || 'Erreur Stripe inconnue.',
        });
        return;
      }

      res.json({ configured: true, url: data.url ?? null, sessionId: data.id, skinId: product.id });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur Stripe inconnue.';
      res.status(500).json({ configured: true, error: message });
    }
  });

  app.get('/api/payments/verify-session', async (req, res) => {
    const sessionId = typeof req.query.session_id === 'string' ? req.query.session_id.trim() : '';
    if (!sessionId || !/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) {
      res.status(400).json({ paid: false, error: 'Identifiant de session invalide.' });
      return;
    }

    const stripeKey = getStripeKey();
    if (!stripeKey) {
      res.status(503).json({ paid: false, configured: false, error: 'Stripe non configuré.' });
      return;
    }

    try {
      const stripeRes = await fetch(
        `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
        {
          headers: { Authorization: `Bearer ${stripeKey}` },
        },
      );
      const session = (await stripeRes.json()) as {
        payment_status?: string;
        metadata?: Record<string, string>;
      } & StripeApiError;
      if (!stripeRes.ok) {
        res.status(stripeRes.status >= 400 ? stripeRes.status : 500).json({
          paid: false,
          error: session.error?.message || 'Vérification impossible.',
        });
        return;
      }
      const metaSkin = session.metadata?.skinId;
      const validSkin = isValidSkinId(metaSkin) ? metaSkin : null;
      const paid = session.payment_status === 'paid' && Boolean(validSkin);
      res.json({ paid, skinId: paid ? validSkin : null });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Vérification impossible.';
      res.status(500).json({ paid: false, error: message });
    }
  });

  // Optional AI map spec endpoint (uses lightweight native REST fetch if GEMINI_API_KEY is configured).
  // Falls back cleanly to the deterministic client generator when no key is set.
  app.post('/api/generate-level', async (req, res) => {
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim().slice(0, 600) : '';
    if (!prompt) {
      res.status(400).json({ error: 'Description vide.' });
      return;
    }
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
      res.json({ fallback: true });
      return;
    }

    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
      const sysInstruction = [
        'Tu es un concepteur de niveaux de jeu de rythme façon Geometry Dash.',
        'Réponds UNIQUEMENT avec un objet JSON strictement valide (aucun texte autour) respectant ce schéma:',
        '{"title":"string max 32 chars","difficulty":"Facile|Moyen|Intermédiaire|Difficile|Virtuose|Extrême|Légendaire","speed":7..13,"length":180..600,"initialBiome":"cobalt|gold|crimson|emerald|amethyst|inferno|nightmare|storm|blizzard|astral_void|sunset|cavern|obsidian_cathedral","trackId":"elise|prelude_c|minuet|turca|swan|canon|moonlight|sym40|nocturne|campanella|bumblebee|dark_castle|dark_castle_pt2|elise_nightmare|winter_wind|fantaisie_impromptu|rush_e","modes":["cube","ship","wave"],"traps":["spike","hollow_spike","obsidian_block","floor_spike_trap","falling_chandelier","electric_gate","laser_beam","crush_pillar","saw","crumble_block"],"hasBossDuel":false,"blackout":boolean,"grab":boolean,"gravityFlip":boolean}',
      ].join(' ');

      const apiRes = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: `${sysInstruction}\nDemande utilisateur: ${prompt}` }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.4 },
        }),
      });
      if (!apiRes.ok) {
        res.json({ fallback: true });
        return;
      }
      const data = (await apiRes.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      if (!rawText) {
        res.json({ fallback: true });
        return;
      }
      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      res.json({ fallback: false, spec: parsed });
    } catch {
      res.json({ fallback: true });
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const isDevRun =
    process.env.npm_lifecycle_event === 'dev' || process.argv.includes('--dev');
  const isProd =
    fs.existsSync(distIndex) && (process.env.NODE_ENV === 'production' || !isDevRun);

  if (isProd) {
    app.use(express.static(distDir, { maxAge: '1h', index: false }));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      // Do not mask missing static files (JS/CSS/audio/images) with index.html
      if (path.extname(req.path)) {
        res.status(404).end();
        return;
      }
      res.sendFile(distIndex);
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    // HMR is disabled in the preview iframe proxy, and Vite 8's /@vite/client still
    // tries to open a WebSocket to port 24678 in middlewareMode. Keep all exports
    // intact (style helpers, hot context) while skipping the dead socket connection.
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result?.code) return next();
        const code = result.code
          .replace(/await wsTransport\.connect\(handlers\);/g, 'return;')
          .replace(/ws\.send\(JSON\.stringify\(data\)\);/g, 'if (ws && ws.readyState === 1) ws.send(JSON.stringify(data));');
        res.setHeader('Content-Type', 'application/javascript');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(code);
      } catch {
        next();
      }
    });
    app.use(vite.middlewares);
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT} (${isProd ? 'production' : 'development'})`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
