const ProfileManager = {

  async save(name, data) {
    const all = await this.getAll();
    all[name] = data;
    await chrome.storage.sync.set({ profiles: all });
  },

  async load(name) {
    const all = await this.getAll();
    return all[name] ?? null;
  },

  async getAll() {
    const result = await chrome.storage.sync.get('profiles');
    return result.profiles ?? {};
  },

  async delete(name) {
    const all = await this.getAll();
    delete all[name];
    await chrome.storage.sync.set({ profiles: all });
  }
};