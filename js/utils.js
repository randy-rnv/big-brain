const Utils = {
  $: (id) => document.getElementById(id),
  rand: (n) => Math.floor(Math.random() * n),
  pick(arr) { return arr[this.rand(arr.length)]; },
  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = this.rand(i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  },
};

const Storage = {
  getBest: () => Number(localStorage.getItem(CONFIG.storageKey) || 0),
  setBest: (score) => localStorage.setItem(CONFIG.storageKey, score),
};
