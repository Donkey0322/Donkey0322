export function loadSeasonArtwork(filename: string) {
  const image = new Image();
  image.src = "/pond/seasons/" + filename;
  return image;
}
