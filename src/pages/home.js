import { MockProvider } from '../providers/mockProvider.js';
import { createRow } from '../components/row.js';

export class Home{
  constructor(opts={}){ this.opts = opts; this.el = document.createElement('div'); this.el.className='home-page'; }

  render(){
    const header = document.createElement('div'); header.className='app-header';
    const brand = document.createElement('div'); brand.className='brand'; brand.textContent='TV Center';
    header.appendChild(brand);

    const rowsWrap = document.createElement('div'); rowsWrap.className='rows';
    this.rowsWrap = rowsWrap;

    this.el.appendChild(header);
    this.el.appendChild(rowsWrap);
    return this.el;
  }

  init(){
    const rows = MockProvider.getHomeRows();
    rows.forEach(r=>{
      const row = createRow(r, (item)=> this._onActivate(item));
      this.rowsWrap.appendChild(row);
    });
    // Configure global navigation with the freshly rendered rows
    if(this.opts && this.opts.navigation){
      this.opts.navigation.setZonesFromRows(this.rowsWrap);
      // set initial focus to first card
      this.opts.navigation.setInitialFocus();
    }
  }

  _onActivate(item){ if(this.opts.onPlay) this.opts.onPlay(item); }

  // Navigation is handled globally via injected `navigation` instance.
}
