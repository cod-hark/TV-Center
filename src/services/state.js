const state = {
  data: {},
  subs: [],
  set(key, value){ this.data[key]=value; this.notify(); },
  get(key){ return this.data[key]; },
  subscribe(fn){ this.subs.push(fn); return ()=>{ this.subs=this.subs.filter(s=>s!==fn) } },
  notify(){ this.subs.forEach(s=>s(this.data)); }
};

export default state;
