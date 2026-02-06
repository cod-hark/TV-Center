import { createCard } from './card.js';

export function createRow(rowData, onItemActivate){
  const row = document.createElement('section');
  row.className = 'row';

  const title = document.createElement('h3');
  title.className = 'row-title';
  title.textContent = rowData.title;

  const container = document.createElement('div');
  container.className = 'row-cards';

  rowData.items.forEach(item => {
    const card = createCard(item);
    card.addEventListener('click', ()=> onItemActivate(item));
    card.addEventListener('keydown', (e)=>{
      if(e.key==='Enter') onItemActivate(item);
    });
    container.appendChild(card);
  });

  row.appendChild(title);
  row.appendChild(container);
  return row;
}
