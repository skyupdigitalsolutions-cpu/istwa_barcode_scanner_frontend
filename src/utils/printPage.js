// Waits for barcodes and logos, so that they are never missing on paper.
// The title becomes the suggested file name when saving as PDF.
export async function printPage(title) {
  const results = await Promise.allSettled([...document.images].map((image) => {
    image.loading = 'eager';
    return image.decode();
  }));
  if (results.some((result) => result.status === 'rejected')) {
    throw 'Some barcodes or pictures did not load, so nothing was printed. Check the connection and print again.';
  }
  const before = document.title;
  document.title = title.replaceAll('/', '-');
  window.print();
  document.title = before;
}
