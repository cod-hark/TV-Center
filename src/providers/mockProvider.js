// Mock Provider — sample data for development and testing
// All video URLs point to public Google sample videos (no auth required)

const MOVIES = [
  {
    id: 'matrix',
    title: 'The Matrix',
    img: 'https://via.placeholder.com/260x150/003d5c/ffffff?text=The+Matrix',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/BigBuckBunny.mp4',
    duration: 7873,
  },
  {
    id: 'inception',
    title: 'Inception',
    img: 'https://via.placeholder.com/260x150/1a3a52/ffffff?text=Inception',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ElephantsDream.mp4',
    duration: 8880,
  },
  {
    id: 'avatar',
    title: 'Avatar',
    img: 'https://via.placeholder.com/260x150/003d66/ffffff?text=Avatar',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerBlazes.mp4',
    duration: 9900,
  },
  {
    id: 'darknight',
    title: 'The Dark Knight',
    img: 'https://via.placeholder.com/260x150/1a1a1a/ffffff?text=Dark+Knight',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/BigBuckBunny.mp4',
    duration: 9300,
  },
  {
    id: 'interstellar',
    title: 'Interstellar',
    img: 'https://via.placeholder.com/260x150/0a2e3a/ffffff?text=Interstellar',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ElephantsDream.mp4',
    duration: 10680,
  },
  {
    id: 'shawshank',
    title: 'The Shawshank Redemption',
    img: 'https://via.placeholder.com/260x150/2a3a4a/ffffff?text=Shawshank',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerBlazes.mp4',
    duration: 8520,
  },
];

const SERIES = [
  {
    id: 'breaking-bad',
    title: 'Breaking Bad',
    img: 'https://via.placeholder.com/260x150/4a1a1a/ffffff?text=Breaking+Bad',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/BigBuckBunny.mp4',
    duration: 3600,
  },
  {
    id: 'westworld',
    title: 'Westworld',
    img: 'https://via.placeholder.com/260x150/1a2a3a/ffffff?text=Westworld',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ElephantsDream.mp4',
    duration: 3300,
  },
  {
    id: 'stranger-things',
    title: 'Stranger Things',
    img: 'https://via.placeholder.com/260x150/3a1a4a/ffffff?text=Stranger+Things',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerBlazes.mp4',
    duration: 3000,
  },
];

export const MockProvider = {
  getHomeRows(){
    return [
      {
        id: 'continue',
        title: '🔥 Continuar viendo',
        items: [MOVIES[0], SERIES[0]].map(item => ({ ...item, progress: 0.3 })),
      },
      {
        id: 'movies',
        title: '🎬 Películas populares',
        items: MOVIES,
      },
      {
        id: 'series',
        title: '📺 Series recomendadas',
        items: SERIES,
      },
      {
        id: 'classics',
        title: '⭐ Clásicos imprescindibles',
        items: MOVIES.slice(2, 5),
      },
    ];
  },

  getItem(id) {
    const all = [...MOVIES, ...SERIES];
    return all.find(item => item.id === id);
  },

  getFavorites(ids) {
    const all = [...MOVIES, ...SERIES];
    return all.filter(item => ids.includes(item.id));
  },

  search(query) {
    const all = [...MOVIES, ...SERIES];
    return all.filter(item =>
      item.title.toLowerCase().includes(query.toLowerCase())
    );
  },
};
