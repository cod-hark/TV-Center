import { Home } from './pages/home.js';
import { Player } from './player/player.js';
import Navigation from './components/navigation.js';

const appRoot = document.getElementById('app');
const playerRoot = document.getElementById('player-root');


const player = new Player(playerRoot);

// Global navigation manager (single focus manager)
const navigation = new Navigation({
  onAction: (action, element) => {
    if(action === 'play'){
      // Some cards may carry data-url; prefer dataset.url
      const url = element && element.dataset && element.dataset.url;
      if(url){
        player.open({ url, id: element.dataset.id });
      }
    }
  },
  onBack: () => {
    // default back: if player open, close it; otherwise noop
    if(player && player.isOpen && player.isOpen()){
      player.close();
      return;
    }
    console.log('Global back');
  }
});

function mount() {
  const home = new Home({ onPlay: (item) => player.open(item), navigation });
  appRoot.appendChild(home.render());
  home.init();
  navigation.attach();
}

window.addEventListener('load', () => {
  mount();
});

export default { mount };
