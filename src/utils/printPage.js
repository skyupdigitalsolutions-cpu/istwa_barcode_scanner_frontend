const TRIES = 4;
const WAIT = 300;

async function areAllLoaded() {
  const results = await Promise.allSettled([...document.images].map((image) => {
    image.loading = 'eager';
    return image.decode();
  }));
  return results.every((result) => result.status === 'fulfilled');
}

// Waits for fonts, barcodes and logos, so that they are never missing on paper.
// A missing logo is replaced by the ISTWA logo, which takes a moment, so it looks a few times.
// The title becomes the suggested file name when saving as PDF.
export async function printPage(title) {
  await document.fonts.ready;
  let isReady = await areAllLoaded();
  for (let tries = 1; !isReady && tries < TRIES; tries += 1) {
    await new Promise((resolve) => { setTimeout(resolve, WAIT); });
    isReady = await areAllLoaded();
  }
  if (!isReady) throw 'Some barcodes or pictures did not load, so nothing was printed. Check the connection and print again.';
  const before = document.title;
  document.title = title.replaceAll('/', '-');
  window.print();
  document.title = before;
}
