const galleryPhotos = document.querySelectorAll('.gallery-photo');

// Keep the varied layout stable for each photo across visits.
function photoSizeSeed(path) {
  let hash = 2166136261;
  for (const char of path) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x7feb352d);
  hash ^= hash >>> 15;
  return (hash >>> 0) / 4294967296;
}

document.querySelectorAll('.mosaic').forEach(mosaic => {
  const items = [...mosaic.querySelectorAll('.mosaic-item')];
  if (!items.length || !('ResizeObserver' in window)) return;
  mosaic.classList.add('is-arranged');
  let lastWidth = 0;
  function arrange() {
    const style = getComputedStyle(mosaic);
    const columns = style.gridTemplateColumns.split(' ').length;
    const gap = parseFloat(style.columnGap);
    const width = mosaic.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    if (width <= 0) return;
    const columnWidth = (width - gap * (columns - 1)) / columns;
    const heights = Array(columns).fill(0);
    for (const item of items) {
      const img = item.querySelector('img');
      const ratio = Number(img.getAttribute('height')) / Number(img.getAttribute('width')) || img.naturalHeight / img.naturalWidth || 1;
      const span = columns > 1 && photoSizeSeed(img.getAttribute('src')) < .28 ? 2 : 1;
      let column = 0;
      let top = Infinity;
      for (let i = 0; i <= columns - span; i++) {
        const candidate = Math.max(...heights.slice(i, i + span));
        if (candidate < top) { top = candidate; column = i; }
      }
      const height = Math.max(1, Math.ceil((columnWidth * span + gap * (span - 1)) * ratio / 4));
      item.style.gridColumn = `${column + 1} / span ${span}`;
      item.style.gridRow = `${top + 1} / span ${height}`;
      for (let i = column; i < column + span; i++) heights[i] = top + height + Math.ceil(gap / 4);
    }
  }
  const observer = new ResizeObserver(() => {
    if (mosaic.clientWidth !== lastWidth) {
      lastWidth = mosaic.clientWidth;
      arrange();
    }
  });
  observer.observe(mosaic);
  items.forEach(item => item.querySelector('img').addEventListener('load', arrange, { once:true }));
  arrange();
});

if (galleryPhotos.length && typeof HTMLDialogElement !== 'undefined') {
  const viewer = document.createElement('dialog');
  viewer.className = 'photo-viewer';
  viewer.setAttribute('aria-label', 'Enlarged photo');

  const photo = document.createElement('img');
  const frame = document.createElement('div');
  frame.className = 'photo-frame';
  frame.append(photo);
  const closeButton = document.createElement('button');
  closeButton.className = 'photo-viewer-close';
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', 'Close photo');
  closeButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  viewer.append(frame, closeButton);
  document.body.append(viewer);

  let opener;
  galleryPhotos.forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      photo.src = link.href;
      photo.alt = link.querySelector('img').alt;
      viewer.showModal();
    });
  });

  closeButton.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    photo.removeAttribute('src');
    if (opener) opener.focus({ preventScroll: true });
  });
}
