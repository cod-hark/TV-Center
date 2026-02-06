// Navigation module — modular version of the legacy `tv.js`
export class Navigation {
  constructor({zonesSelectors = [], onAction = null, onBack = null} = {}){
    this.zonesSelectors = zonesSelectors; // array of CSS selectors for each focus zone
    this.zones = [];
    this.currentZone = 0;
    this.currentIndex = 0;
    this.onAction = onAction;
    this.onBack = onBack;
    this._boundKey = this._handleKey.bind(this);
  }

  // take a snapshot of DOM node lists for each selector
  snapshotZones(){
    if(this._rowsContainer){
      // zones already set from rows container
      return;
    }
    this.zones = this.zonesSelectors.map(s => Array.from(document.querySelectorAll(s)));
  }

  // Build zones by reading each `.row-cards` inside the provided container
  setZonesFromRows(rowsContainer){
    if(typeof rowsContainer === 'string') rowsContainer = document.querySelector(rowsContainer);
    if(!rowsContainer) return;
    const rows = Array.from(rowsContainer.querySelectorAll('.row-cards'));
    this.zones = rows.map(r => Array.from(r.querySelectorAll('.card')));
    this._rowsContainer = rowsContainer;
  }

  setInitialFocus(){
    this.snapshotZones();
    if(this.zones[0] && this.zones[0][0]) this.zones[0][0].focus();
  }

  moveHorizontal(direction){
    const zone = this.zones[this.currentZone] || [];
    if(zone.length === 0) return;
    this.currentIndex += direction;
    if(this.currentIndex < 0) this.currentIndex = zone.length - 1;
    if(this.currentIndex >= zone.length) this.currentIndex = 0;
    const el = zone[this.currentIndex];
    if(el) el.focus();
  }

  moveVertical(direction){
    const newZone = this.currentZone + direction;
    if(newZone < 0 || newZone >= this.zones.length) return;
    this.currentZone = newZone;
    this.currentIndex = 0;
    const zone = this.zones[this.currentZone];
    if(zone && zone[0]) zone[0].focus();
  }

  activateCurrent(){
    const zone = this.zones[this.currentZone] || [];
    const element = zone[this.currentIndex];
    if(!element) return;
    const action = element.dataset && element.dataset.action;
    if(this.onAction) return this.onAction(action, element);
    // default behaviour: follow a link or click
    if(element.tagName === 'A' && element.href) return (window.location.href = element.href);
    element.click && element.click();
  }

  handleBack(){
    if(this.onBack) return this.onBack();
    // default: do nothing
    console.log('NAV: back');
  }

  _handleKey(e){
    switch(e.key){
      case 'ArrowRight':
        this.moveHorizontal(1);
        e.preventDefault();
        break;
      case 'ArrowLeft':
        this.moveHorizontal(-1);
        e.preventDefault();
        break;
      case 'ArrowDown':
        this.moveVertical(1);
        e.preventDefault();
        break;
      case 'ArrowUp':
        this.moveVertical(-1);
        e.preventDefault();
        break;
      case 'Enter':
        this.activateCurrent();
        e.preventDefault();
        break;
      case 'Backspace':
      case 'Escape':
        this.handleBack();
        e.preventDefault();
        break;
    }
  }

  attach(){
    this.snapshotZones();
    document.addEventListener('keydown', this._boundKey);
    window.addEventListener('load', ()=> this.setInitialFocus());
  }

  detach(){
    document.removeEventListener('keydown', this._boundKey);
  }
}

export default Navigation;
