// Spotify keeps every album cover at 640, 300 and 64 pixels under the same id.
// Confessions store the 640 one, which is far too big for a small thumbnail.
const LARGE = "https://i.scdn.co/image/ab67616d0000b273";

export function smallCover(url, size) {
  if (!url?.startsWith(LARGE)) return null;
  const id = url.slice(LARGE.length);
  const medium = `https://i.scdn.co/image/ab67616d00001e02${id}`;
  return {
    src: medium,
    srcSet: `https://i.scdn.co/image/ab67616d00004851${id} 64w, ${medium} 300w`,
    sizes: `${size}px`,
  };
}
