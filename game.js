const GameEngine = {
  state: {
    level: 1,
    xp: 0,
    maxXp: 100,
    hp: 100,
    maxHp: 100,
    gold: 0, 
    rank: "Novice", // İngilizce Başlangıç
    inventory: ['default'], 
    activeTheme: 'default',
    nemesisList: [],
    combo: 0,
    collectedWords: [],
    isMuted: false,
    isMinimized: false,
    language: 'en' // YENİ: Varsayılan Dil İngilizce
  },

  // --- MARKET LİSTESİ ---
  shopItems: [
    // YENİ EKLENDİ: Default Tema (Kullanıcının envanterinde var ve fiyatı 0)
    { id: 'default', price: 0, type: 'theme' }, 
    
    // --- TÜKETİLEBİLİR (T1: ERKEN KULLANIM) ---
    { id: 'potion_small', price: 35, type: 'consumable', effect: 'hp+20' }, 
    { id: 'potion_big', price: 90, type: 'consumable', effect: 'hp+50' }, 
    { id: 'xp_boost', price: 175, type: 'consumable', effect: 'xp+50' },
    
    // --- TEMALAR (T2: UZUN VADELİ KOLEKSİYON) ---
    { id: 'theme_medieval', price: 250, type: 'theme' },
    { id: 'theme_zombie', price: 300, type: 'theme' },
    { id: 'theme_space', price: 350, type: 'theme' },
    { id: 'theme_cyberpunk', price: 400, type: 'theme' }, 
    { id: 'theme_gta', price: 450, type: 'theme' },
    { id: 'theme_gow', price: 550, type: 'theme' },
    { id: 'theme_elden', price: 600, type: 'theme' } // En zorlu tema
  ],

  loadState: function(callback) {
    chrome.storage.local.get(['hunterState'], (result) => {
      if (result.hunterState) {
        this.state = { ...this.state, ...result.hunterState };
        // Eksik veri kontrolü
        if (!this.state.inventory) this.state.inventory = ['default'];
        if (!this.state.activeTheme) this.state.activeTheme = 'default';
        if (!this.state.nemesisList) this.state.nemesisList = [];
        if (typeof this.state.combo === 'undefined') this.state.combo = 0;
        if (!this.state.language) this.state.language = 'en';
      }
      if (callback) callback();
    });
  },

  saveState: function() {
    chrome.storage.local.set({ hunterState: this.state });
  },

  // RÜTBELER 
  getRankName: function(lvl) {
    if (lvl >= 100) return "German God ⚡";
    if (lvl >= 90) return "Demi-God 🔱";
    if (lvl >= 80) return "Ruler 👑";
    if (lvl >= 70) return "Sage 🧙‍♂️";
    if (lvl >= 60) return "Ancient 📜";
    if (lvl >= 50) return "Legend 🌟";
    if (lvl >= 40) return "Word Bender 🌀";
    if (lvl >= 35) return "Guardian 🛡️";
    if (lvl >= 30) return "The Chosen ✨";
    if (lvl >= 25) return "Master Hunter 🥋";
    if (lvl >= 20) return "Master 🏅";
    if (lvl >= 15) return "Warrior ⚔️";
    if (lvl >= 10) return "Hunter 🏹";
    if (lvl >= 5) return "Scout 👁️";
    return "Novice 🐣";
  },

  // --- COMBO YÖNETİMİ ---
  incrementCombo: function() {
    this.state.combo++;
    this.saveState();
    return this.state.combo;
  },

  resetCombo: function() {
    this.state.combo = 0;
    this.saveState();
  },

  getMultiplier: function() {
    const c = this.state.combo;
    if (c >= 10) return 5; 
    if (c >= 5) return 4;  
    if (c >= 3) return 2;  
    return 1;
  },

  // --- KELİME AÇMA ---
  unlockWord: function(germanWord) {
    if (!this.state.collectedWords) this.state.collectedWords = [];
    if (!this.state.collectedWords.includes(germanWord)) {
      this.state.collectedWords.push(germanWord);
      this.saveState();
      return true;
    }
    return false;
  },

  // --- XP VE BOSS TETİKLEYİCİ ---
  gainXp: function(amount) {
    this.state.xp += amount;
    this.state.gold += 5; 
    
    if (this.state.xp >= this.state.maxXp) {
      this.state.xp = this.state.maxXp; 
      this.saveState();
      return "BOSS_READY"; 
    }
    
    this.saveState();
    return false;
  },

  // --- BOSS SİSTEMİ ---
  completeBossFight: function() {
    this.state.level++;
    this.state.xp = 0;
    this.state.maxXp = Math.floor(this.state.maxXp * 1.5);
    this.state.hp = this.state.maxHp;
    this.state.gold += 100; 
    this.state.rank = this.getRankName(this.state.level);
    this.saveState();
  },

  failBossFight: function() {
    const status = this.takeDamage(50); 
    if (status === "ALIVE") {
        this.state.xp = Math.floor(this.state.maxXp * 0.7);
        this.state.combo = 0;
        this.saveState();
    }
    return status;
  },

  // --- HASAR VE SIFIRLAMA ---
  takeDamage: function(amount) {
    this.state.hp -= amount;
    if (this.state.hp <= 0) {
      this.state.hp = 0;
      this.resetProgress();
      return "DEAD";
    }
    this.saveState();
    return "ALIVE";
  },

  resetProgress: function() {
    this.state.level = 1;
    this.state.xp = 0;
    this.state.maxXp = 100;
    this.state.hp = 100;
    this.state.gold = 0;
    this.state.rank = "Novice";
    this.state.inventory = ['default'];
    this.state.activeTheme = 'default';
    this.state.nemesisList = [];
    this.state.combo = 0;
    this.saveState();
  },
  
  // --- MARKET İŞLEMLERİ (DEFAULT TEMA KONTROLÜ EKLENDİ) ---
  buyItem: function(itemId) {
    const item = this.shopItems.find(i => i.id === itemId);
    if (!item) return { success: false, msgKey: "msg_item_not_found" };

    if (this.state.gold >= item.price) {
      // Tüketilebilir
      if (item.type === 'consumable') {
        
        if ((item.effect === 'hp+20' || item.effect === 'hp+50') && this.state.hp >= this.state.maxHp) {
            return { success: false, msgKey: "msg_hp_full" };
        }

        this.state.gold -= item.price;
        
        if(item.effect === 'hp+20') this.state.hp = Math.min(this.state.hp + 20, this.state.maxHp);
        if(item.effect === 'hp+50') this.state.hp = Math.min(this.state.hp + 50, this.state.maxHp);
        
        if(item.effect === 'xp+50') {
             const res = this.gainXp(50);
             if(res === "BOSS_READY") return { success: true, msgKey: "msg_used_boss", bossReady: true };
        }
        
        this.saveState();
        return { success: true, msgKey: "msg_used" };
      }
      
      // Tema
      if (item.type === 'theme') {
        if (this.state.inventory.includes(itemId)) return { success: false, msgKey: "msg_already_owned" };
        
        this.state.gold -= item.price;
        this.state.inventory.push(itemId);
        this.saveState();
        return { success: true, msgKey: "msg_purchased" };
      }
    }
    return { success: false, msgKey: "msg_no_gold" };
  },

  equipTheme: function(themeId) {
    // TEMA KONTROLÜ: Envanterde varsa VEYA default tema ise kuşanabilir.
    if (this.state.inventory.includes(themeId) || themeId === 'default') { 
      this.state.activeTheme = themeId;
      this.saveState();
      return true;
    }
    return false;
  },

  // --- NEMESIS ---
  addNemesis: function(germanWord) {
    if (!this.state.nemesisList.includes(germanWord)) {
      this.state.nemesisList.push(germanWord);
      this.saveState();
      return true;
    }
    return false;
  },

  isNemesis: function(germanWord) {
    return this.state.nemesisList && this.state.nemesisList.includes(germanWord);
  },

  defeatNemesis: function(germanWord) {
    const index = this.state.nemesisList.indexOf(germanWord);
    if (index > -1) {
      this.state.nemesisList.splice(index, 1);
      this.saveState();
      return true;
    }
    return false;
  }
};