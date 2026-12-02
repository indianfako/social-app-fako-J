import { isLocalMediaRef, inferMediaKindFromRef } from '@/utils/mediaStore';

export function parseExternalMediaUrl(rawUrl, origin) {
  const url = String(rawUrl || '').trim();
  if (!url) {
    return { mediaType: 'text', embedUrl: '', isEmbed: false, provider: '' };
  }

  // Local IndexedDB media references
  if (isLocalMediaRef(url)) {
    const kind = inferMediaKindFromRef(url);
    if (kind === 'image') {
      return { mediaType: 'image', embedUrl: url, isEmbed: false, provider: 'Obrázok' };
    }
    if (kind === 'audio') {
      return { mediaType: 'audio', embedUrl: url, isEmbed: false, provider: 'Audio' };
    }
    return { mediaType: 'video', embedUrl: url, isEmbed: false, provider: 'Video' };
  }

  // YouTube (watch, youtu.be, shorts, live, embed)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|v\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
  );
  if (ytMatch) {
    const originParam = origin ? `&origin=${encodeURIComponent(origin)}` : '';
    return {
      mediaType: 'video',
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0${originParam}`,
      isEmbed: true,
      provider: 'YouTube',
    };
  }

  // Vimeo
  const vimeoMatch = url.match(/(?:player\.)?vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch) {
    return {
      mediaType: 'video',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
      isEmbed: true,
      provider: 'Vimeo',
    };
  }

  // TikTok
  const tiktokMatch = url.match(/tiktok\.com\/(?:@[^/]+\/video\/|embed\/v2\/)(\d+)/i);
  if (tiktokMatch) {
    return {
      mediaType: 'video',
      embedUrl: `https://www.tiktok.com/embed/v2/${tiktokMatch[1]}`,
      isEmbed: true,
      provider: 'TikTok',
    };
  }

  // Data URLs or blob URLs
  if (url.startsWith('data:video/') || url.startsWith('blob:')) {
    return { mediaType: 'video', embedUrl: url, isEmbed: false, provider: 'Video' };
  }
  if (url.startsWith('data:image/')) {
    return { mediaType: 'image', embedUrl: url, isEmbed: false, provider: 'Obrázok' };
  }

  // Direct video files
  if (/\.(mp4|webm|mov|m4v|ogv|ogg)(\?.*)?$/i.test(url)) {
    return { mediaType: 'video', embedUrl: url, isEmbed: false, provider: 'Video' };
  }

  // Direct image URLs or known image CDNs
  if (
    /\.(jpg|jpeg|png|gif|webp|avif|svg|bmp)(\?.*)?$/i.test(url) ||
    url.includes('media.base44.com/images') ||
    url.includes('images.unsplash.com') ||
    url.includes('scontent.') ||
    url.includes('fbcdn.net') ||
    url.includes('pbs.twimg.com')
  ) {
    return { mediaType: 'image', embedUrl: url, isEmbed: false, provider: 'Obrázok' };
  }

  let provider = 'Odkaz';
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    if (host.includes('facebook.com') || host.includes('fb.watch')) provider = 'Facebook';
    else if (host.includes('instagram.com')) provider = 'Instagram';
    else if (host.includes('tiktok.com')) provider = 'TikTok';
    else if (host.includes('twitter.com') || host.includes('x.com')) provider = 'X';
    else provider = host;
  } catch {
    // keep default
  }

  return { mediaType: 'link', embedUrl: url, isEmbed: false, provider };
}

export function extractFirstUrl(text) {
  const match = String(text || '').match(/https?:\/\/[^\s<>"{}|\\^`\[\]]+/i);
  return match ? match[0] : '';
}
