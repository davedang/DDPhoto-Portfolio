document.querySelectorAll('.carousel').forEach((carousel) => {
  const slides = [...carousel.querySelectorAll('.slide')];
  const previous = carousel.querySelector('.previous');
  const next = carousel.querySelector('.next');
  const dots = carousel.querySelector('.dots');
  if (slides.length < 2) {
    previous.hidden = true;
    next.hidden = true;
    dots.hidden = true;
    return;
  }
  let active = Math.max(0, slides.findIndex((slide) => slide.classList.contains('active')));
  slides.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.className = `dot${index === active ? ' active' : ''}`;
    dot.type = 'button';
    dot.setAttribute('aria-label', `Show photo ${index + 1}`);
    dot.addEventListener('click', () => show(index));
    dots.append(dot);
  });
  function show(index) {
    active = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('active', i === active));
    [...dots.children].forEach((dot, i) => dot.classList.toggle('active', i === active));
  }
  previous.addEventListener('click', () => show(active - 1));
  next.addEventListener('click', () => show(active + 1));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(active - 1);
    if (event.key === 'ArrowRight') show(active + 1);
  });
});
