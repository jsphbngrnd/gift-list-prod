import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url || typeof url !== 'string') {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      );
    }

    // Fetch the page
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch URL');
    }

    const html = await response.text();

    // Extract data using regex patterns
    const data: {
      name?: string;
      price?: string;
      picture?: string;
    } = {};

    // Try to extract Open Graph title or meta title
    const ogTitleMatch = html.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i);
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (ogTitleMatch) {
      data.name = ogTitleMatch[1].trim();
    } else if (titleMatch) {
      data.name = titleMatch[1].trim();
    }

    // Try to extract Open Graph image
    const ogImageMatch = html.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i);
    if (ogImageMatch) {
      data.picture = ogImageMatch[1].trim();
    }

    // Try to extract price - look for various price patterns
    const pricePatterns = [
      /<meta\s+property=["']product:price:amount["']\s+content=["']([^"']+)["']/i,
      /<span[^>]*class=["'][^"']*price[^"']*["'][^>]*>([^<]+)<\/span>/i,
      /€\s*([\d,]+\.?\d*)/i,
      /EUR\s*([\d,]+\.?\d*)/i,
      /(["']price["']|["']amount["'])[^>]*>([^<]+)</i,
    ];

    for (const pattern of pricePatterns) {
      const match = html.match(pattern);
      if (match) {
        const priceValue = match[1] || match[2];
        if (priceValue && !isNaN(parseFloat(priceValue.replace(/,/g, '')))) {
          const numPrice = parseFloat(priceValue.replace(/,/g, ''));
          data.price = `€${numPrice.toFixed(2).replace(/\.00$/, '')}`;
          break;
        }
      }
    }

    // If no price found, try to find any number that looks like a price
    if (!data.price) {
      const priceMatch = html.match(/(\d+[,.]?\d*)\s*€/i) || html.match(/€\s*(\d+[,.]?\d*)/i);
      if (priceMatch) {
        const numPrice = parseFloat(priceMatch[1].replace(/,/g, '.'));
        data.price = `€${numPrice.toFixed(2).replace(/\.00$/, '')}`;
      }
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Scraping error:', error);
    return NextResponse.json(
      { error: 'Failed to scrape product information' },
      { status: 500 }
    );
  }
}

