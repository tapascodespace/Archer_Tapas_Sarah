import { NextRequest, NextResponse } from 'next/server';

function sanitizeHtml(html: string): string {
  const withoutScripts = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<noscript[^>]*>[\s\S]*?<\/noscript>/gi, '');
  const text = withoutScripts
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text;
}

function decodeHtml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function cleanUtilityNoise(str: string): string {
  if (!str) return '';
  let cleaned = str
    // Drop bracketed utility selectors like [&]:text-md
    .replace(/\[&[^\s]+\]:[^\s]+/g, ' ')
    // Drop common utility-class tokens (text-, font-, leading-, hover:, group-, mb-, etc.)
    .replace(/\b(?:text|font|leading|tracking|hover|group|mb|mt|mr|ml|px|py|pt|pb|pl|pr|min|max|space|rounded|shadow|border|bg|flex|grid|items|justify|gap|not-first)[^\s]*\b/gi, ' ')
    // Drop stray class-like fragments with colons
    .replace(/\b\w+:[^\s]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return cleaned;
}

function extractTitle(html: string): string {
  const match = html.match(/<title>([^<]+)<\/title>/i);
  return match ? match[1].trim() : '';
}

function deriveNameAndHeadline(title: string): { name?: string; headline?: string } {
  if (!title) return {};
  const cleaned = title.replace(/\s*\|\s*LinkedIn.*$/i, '').replace(/\s*-\s*LinkedIn.*$/i, '').trim();
  const parts = cleaned.split(/\s+-\s+|\s*\|\s*/).map(p => p.trim()).filter(Boolean);
  const name = parts[0];
  const headline = parts.slice(1).join(' • ') || undefined;
  return { name, headline };
}

function extractExperiences(text: string): string[] {
  if (!text) return [];
  const normalized = cleanUtilityNoise(text.replace(/\s+/g, ' ').trim());
  const anchor = normalized.toLowerCase().indexOf('experience');
  const windowText = anchor >= 0 ? normalized.slice(anchor, anchor + 900) : normalized.slice(0, 900);
  const pieces = windowText
    .split(/\u2022|\u00b7|·|•|\||\s-\s| - /)
    .map(p => cleanUtilityNoise(p).trim())
    .filter(p => p.length > 8 && /[a-zA-Z]/.test(p))
    .map(p => p.replace(/\s{2,}/g, ' '))
    .filter(Boolean)
    .slice(0, 5);
  // Deduplicate while preserving order
  const seen = new Set<string>();
  return pieces.filter(p => {
    if (seen.has(p)) return false;
    seen.add(p);
    return true;
  });
}

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();
    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'Missing url' }, { status: 400 });
    }
    if (!/^https?:\/\//i.test(url)) {
      return NextResponse.json({ error: 'URL must start with http or https' }, { status: 400 });
    }
    if (!url.includes('linkedin.com')) {
      return NextResponse.json({ error: 'Provide a LinkedIn profile URL' }, { status: 400 });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);

    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (LinkedIn context fetcher) Archer-App',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      signal: controller.signal,
      redirect: 'follow',
    });

    clearTimeout(timeout);

    if (!res.ok) {
      return NextResponse.json({ error: `Fetch failed: ${res.status}` }, { status: res.status });
    }

    const html = await res.text();
    const rawText = sanitizeHtml(html);
    const decoded = decodeHtml(rawText);
    const text = cleanUtilityNoise(decoded);
    const title = extractTitle(html);
    const { name, headline } = deriveNameAndHeadline(title);
    const experiences = extractExperiences(text);
    const preview = text.slice(0, 420);

    return NextResponse.json({
      profile: {
        url,
        name,
        headline,
        experiences,
        preview,
        rawText,
      },
      text,
      preview,
    });
  } catch (err: any) {
    const message = err?.name === 'AbortError'
      ? 'Request timed out'
      : (err?.message || 'LinkedIn fetch failed');
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
