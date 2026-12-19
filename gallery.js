const galleryPhotos = document.querySelectorAll('.gallery-photo');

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
