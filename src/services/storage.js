// Storage service — simple wrapper over localStorage
// Manages: resume points, favorites, last section, user preferences

const STORAGE_KEYS = {
  RESUME_POINTS: 'tv_resume_points', // { itemId: { time, duration, lastWatch } }
  FAVORITES: 'tv_favorites', // [ itemId1, itemId2, ... ]
  LAST_SECTION: 'tv_last_section', // string: 'home', 'section', etc
  VOLUME: 'tv_volume', // 0-100
};

export class StorageService {
  static getResumePoint(itemId) {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESUME_POINTS) || '{}');
    return data[itemId] || null;
  }

  static setResumePoint(itemId, { time, duration, lastWatch = Date.now() } = {}) {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESUME_POINTS) || '{}');
    data[itemId] = { time, duration, lastWatch };
    localStorage.setItem(STORAGE_KEYS.RESUME_POINTS, JSON.stringify(data));
  }

  static getAllResumePoints() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.RESUME_POINTS) || '{}');
  }

  // Favorites (boolean)
  static isFavorite(itemId) {
    const favs = JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES) || '[]');
    return favs.includes(itemId);
  }

  static toggleFavorite(itemId) {
    const favs = JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES) || '[]');
    const idx = favs.indexOf(itemId);
    if (idx > -1) {
      favs.splice(idx, 1);
    } else {
      favs.push(itemId);
    }
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favs));
    return favs.includes(itemId);
  }

  static getFavorites() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.FAVORITES) || '[]');
  }

  // Last section
  static getLastSection() {
    return localStorage.getItem(STORAGE_KEYS.LAST_SECTION) || 'home';
  }

  static setLastSection(section) {
    localStorage.setItem(STORAGE_KEYS.LAST_SECTION, section);
  }

  // Volume
  static getVolume() {
    return parseInt(localStorage.getItem(STORAGE_KEYS.VOLUME) || '80', 10);
  }

  static setVolume(vol) {
    localStorage.setItem(STORAGE_KEYS.VOLUME, Math.max(0, Math.min(100, vol)).toString());
  }

  // Clear all (for dev)
  static clear() {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  }
}

export default StorageService;
