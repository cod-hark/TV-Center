export function save(key, value){
  try{ localStorage.setItem(key, JSON.stringify(value)); }catch(e){console.warn('Storage save failed',e)}
}

export function load(key, fallback=null){
  try{ const v=localStorage.getItem(key); return v ? JSON.parse(v): fallback; }catch(e){return fallback}
}
