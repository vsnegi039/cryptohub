export function toHttpUrl(uri: string): string {
  if (uri.startsWith('ipfs://')) return `https://ipfs.io/ipfs/${uri.slice('ipfs://'.length)}`;
  if (uri.startsWith('data:') || uri.startsWith('http')) return uri;
  return uri;
}

/**
 * Unwraps image URLs that are search/redirect pages rather than actual images.
 * Google Images "imgres" links embed the real image URL in their `imgurl` param,
 * which browsers cannot render in an <img> tag.
 */
export function resolveImageUrl(image: string): string {
  const lower = image.toLowerCase();
  try {
    const imgurl = new URL(image).searchParams.get('imgurl');
    if (imgurl) return imgurl;
  } catch {
    return image
  }
  return image;
}

export function metadataToDataUri(name: string, description: string, imageUrl: string): string {
  const json = JSON.stringify({ name, description, image: imageUrl });
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return `data:application/json;base64,${btoa(bin)}`;
}
