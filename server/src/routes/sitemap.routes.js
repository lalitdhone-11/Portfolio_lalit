import { Router } from 'express';
import { Page, Project } from '../models/index.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

function escapeXml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

router.get(
  '/sitemap.xml',
  asyncHandler(async (_req, res) => {
    const baseUrl = (env.CLIENT_URL[0] || 'http://localhost:5173').replace(/\/+$/, '');

    const [pages, projects] = await Promise.all([
      Page.find({ published: { $ne: null } }).select('slug publishedAt').lean(),
      Project.find({ publicationStatus: 'published' }).select('slug updatedAt').lean(),
    ]);

    const urls = [];

    for (const page of pages) {
      const loc = `${baseUrl}${page.slug === '/' ? '' : page.slug}`;
      const lastmod = page.publishedAt ? new Date(page.publishedAt).toISOString() : '';
      urls.push({ loc, lastmod });
    }

    for (const project of projects) {
      const loc = `${baseUrl}/projects/${encodeURIComponent(project.slug)}`;
      const lastmod = project.updatedAt ? new Date(project.updatedAt).toISOString() : '';
      urls.push({ loc, lastmod });
    }

    const entries = urls
      .map(
        (u) =>
          `  <url>\n    <loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}\n  </url>`
      )
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`;

    res.set('Content-Type', 'application/xml; charset=utf-8');
    res.status(200).send(xml);
  })
);

export default router;
