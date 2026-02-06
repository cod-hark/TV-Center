export function createCard(item){
  const el = document.createElement('button');
  el.className = 'card';
  el.setAttribute('tabindex','0');
  el.dataset.id = item.id;
  el.dataset.url = item.url || '';
  el.dataset.action = 'play'; // Global navigation action

  const img = document.createElement('img');
  img.src = item.img || '';
  img.alt = item.title || '';

  const meta = document.createElement('div');
  meta.className = 'meta';
  meta.textContent = item.title || '';

  el.appendChild(img);
  el.appendChild(meta);
  return el;
}
