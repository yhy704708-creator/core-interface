/* --- modules/app/04-store.js --- */
const store = {
  get(k, d) {
    try {
      return localStorage.getItem(k) ?? d;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch (e) {}
  },
};

/* ===== apps (dock + launcher + apps page) ===== */
