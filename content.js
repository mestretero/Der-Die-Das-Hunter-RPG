// =========================================
// 1. BAŞLATMA VE AYARLAR
// =========================================
GameEngine.loadState(() => {
  createHUD();
  updateHUD();
  updateRageVisuals();
  applyTheme();
  updateSoundIcon(); 
  updateLangIcon();
  huntWordsInNode(document.body);
  observeChanges();
});

// --- SES SİSTEMİ (GERİ GELDİ!) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
  if (GameEngine.state.isMuted) return; 

  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  const now = audioCtx.currentTime;

  if (type === 'success') { // Coin Sesi
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(2000, now + 0.1);
    gainNode.gain.setValueAtTime(0.1, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } 
  else if (type === 'fail') { // Hata Sesi
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.linearRampToValueAtTime(100, now + 0.15);
    gainNode.gain.setValueAtTime(0.1, now);
    gainNode.gain.linearRampToValueAtTime(0.01, now + 0.15);
    osc.start(now);
    osc.stop(now + 0.15);
  }
  else if (type === 'levelup') { // Level Up
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.setValueAtTime(554, now + 0.1);
    osc.frequency.setValueAtTime(659, now + 0.2);
    gainNode.gain.setValueAtTime(0.1, now);
    gainNode.gain.linearRampToValueAtTime(0, now + 0.4);
    osc.start(now);
    osc.stop(now + 0.4);
  }
  else if (type === 'boss') { // Boss Giriş
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, now);
    osc.frequency.linearRampToValueAtTime(50, now + 1);
    gainNode.gain.setValueAtTime(0.2, now);
    gainNode.gain.linearRampToValueAtTime(0, now + 1);
    osc.start(now);
    osc.stop(now + 1);
  }
}

// --- ŞİFRELEME ---
function safeEncode(obj) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(obj))));
}

function safeDecode(str) {
  return JSON.parse(decodeURIComponent(escape(atob(str))));
}

// =========================================
// 2. ÇEVİRİ VE TERCÜMAN MOTORU
// =========================================
const TRANSLATIONS = {
  en: {
    // ... (Eski kodların aynen kalıyor) ...
    label_gold: "GOLD", label_lvl: "LVL", label_hp: "HP", txt_locked: "(Locked)",
    album_title: "HUNTER'S JOURNAL", album_sub: "Collected Words", market_title: "MARKET",
    btn_album: "ALBUM 📖", btn_market: "MARKET 🛒", inventory: "🎒 INVENTORY", market_sec: "🛒 MARKET",
    btn_buy: "BUY", btn_equip: "EQUIP", btn_active: "ACTIVE",
    info_header: "HUNTER'S GUIDE 📜", info_how: "⚔️ HOW TO PLAY",
    info_how_desc: "Click yellow words. Choose the correct article to hunt them.",
    info_rage: "🔥 COMBO & RAGE", info_rage_desc: "10+ Combo triggers RAGE MODE (x5 Rewards).",
    info_nem: "💀 BLACKLIST", info_nem_desc: "Wrong answers become Enemies. Find them again for 3x Rewards.",
    info_boss: "👹 BOSS FIGHT", info_boss_desc: "When XP is full, Boss appears! Answer 3 questions to Level Up.",
    boss_name: "GRAMMAR TROLL", boss_desc: "Answer 3 questions to Level Up!", boss_ready: "Are you ready?",
    boss_start: "START FIGHT ⚔️", victory: "VICTORY! 🏆", victory_desc: "You defeated the Troll!",
    defeat: "DEFEAT! 💀", reward_btn: "CLAIM REWARD", escape_btn: "ESCAPE", correct_ans: "Correct answer:",
    defeat_desc: "XP lost and HP reduced.", msg_nemesis_kill: "\n💀 REVENGE TAKEN! (3x Reward)",
    msg_new_word: " 📖 ADDED TO ALBUM!", msg_nemesis_add: "⚠️ ADDED TO BLACKLIST!",
    msg_dead: "💀 YOU DIED! Progress reset.", msg_boss_win: "CONGRATS! +100 Gold earned!",
    msg_congrats: "CONGRATS!", popup_q: "What is the article?",
    info_donate: "☕ Buy Developer a Coffee",
    popup_close: "CLOSE",
    
    // --- MARKET MESAJLARI (YENİ EKLENDİ) ---
    msg_used: "Used! Effect applied.",
    msg_used_boss: "Used! BOSS IS COMING!",
    msg_purchased: "Purchased! You can equip it now.",
    msg_no_gold: "Not enough Gold!",
    msg_hp_full: "HP is already full!",
    msg_already_owned: "You already own this!",
    msg_item_not_found: "Item not found error.",

    // ... (Ürün isimleri ve Rütbeler aynen kalıyor) ...
    item_potion_small: "Small Health Potion (+20 HP)",
    item_potion_big: "Large Health Potion (+50 HP)",
    item_xp: "Book of Knowledge (+50 XP)",
    default: "Default Theme (Clean)",
    theme_medieval: "Medieval Theme 🛡️", theme_cyberpunk: "Cyberpunk 2077 🤖",
    theme_space: "Deep Space 🌌", theme_zombie: "Zombie Outbreak 🧟",
    theme_gta: "Urban Legend 🚔", theme_gow: "Nordic Rage 🪓", theme_elden: "Ancient Kingdom 👑",

    rank_0: "Novice 🐣", rank_1: "Scout 👁️", rank_2: "Hunter 🏹", rank_3: "Warrior ⚔️",
    rank_4: "Master 🏅", rank_5: "Master Hunter 🥋", rank_6: "The Chosen ✨", rank_7: "Guardian 🛡️",
    rank_8: "Word Bender 🌀", rank_9: "Legend 🌟", rank_10: "Ancient 📜", rank_11: "Sage 🧙‍♂️",
    rank_12: "Ruler 👑", rank_13: "Demi-God 🔱", rank_14: "German God ⚡"
  },
  tr: {
    // ... (Eski kodların aynen kalıyor) ...
    label_gold: "ALTIN", label_lvl: "SVY", label_hp: "CAN", txt_locked: "(Kilitli)",
    album_title: "AVCI GÜNLÜĞÜ", album_sub: "Toplanan Kelimeler", market_title: "MARKET",
    btn_album: "ALBÜM 📖", btn_market: "MARKET 🛒", inventory: "🎒 ENVANTERİM", market_sec: "🛒 MARKET",
    btn_buy: "SATIN AL", btn_equip: "KUŞAN", btn_active: "AKTİF",
    info_header: "AVCI EL KİTABI 📜", info_how: "⚔️ NASIL OYNANIR?",
    info_how_desc: "Sarı kelimelere tıkla. Doğru artikeli seçerek kelimeyi avla.",
    info_rage: "🔥 COMBO & RAGE", info_rage_desc: "10+ Kombo'da RAGE MODU açılır (x5 Ödül).",
    info_nem: "💀 KARA LİSTE", info_nem_desc: "Yanlış bildiğin kelime Düşman olur. Tekrar bulup doğru bilirsen 3 Katı Ödül.",
    info_boss: "👹 BOSS SAVAŞI", info_boss_desc: "XP dolunca Boss gelir! 3 soruyu bilirsen seviye atlarsın.",
    boss_name: "GRAMER TROLÜ", boss_desc: "Level atlamak için 3 soruyu bil!", boss_ready: "Hazır mısın?",
    boss_start: "SAVAŞA BAŞLA ⚔️", victory: "ZAFER! 🏆", victory_desc: "Trolü yendin!",
    defeat: "YENİLDİN! 💀", reward_btn: "ÖDÜLÜ AL", escape_btn: "KAÇ", correct_ans: "Doğru cevap:",
    defeat_desc: "XP azaldı ve canın yandı.", msg_nemesis_kill: "\n💀 İNTİKAM ALINDI! (3x Ödül)",
    msg_new_word: " 📖 ALBÜME EKLENDİ!", msg_nemesis_add: "⚠️ KARA LİSTEYE ALINDI!",
    msg_dead: "💀 ÖLDÜNÜZ! İlerleme sıfırlandı.", msg_boss_win: "TEBRİKLER! +100 Altın kazandın!",
    msg_congrats: "TEBRİKLER!", popup_q: "Bu kelimenin artikeli ne?",
    info_donate: "☕ Geliştiriciye Kahve Ismarla",
    popup_close: "KAPAT",

    // --- MARKET MESAJLARI (YENİ EKLENDİ - TÜRKÇE) ---
    msg_used: "Kullanıldı! Etki uygulandı.",
    msg_used_boss: "Kullanıldı! BOSS GELİYOR!",
    msg_purchased: "Satın alındı! Şimdi kuşanabilirsin.",
    msg_no_gold: "Yetersiz Altın!",
    msg_hp_full: "Canın zaten dolu!",
    msg_already_owned: "Buna zaten sahipsin!",
    msg_item_not_found: "Ürün bulunamadı hatası.",

    // ... (Ürün isimleri ve Rütbeler aynen kalıyor) ...
    item_potion_small: "Küçük Can İksiri (+20 HP)",
    item_potion_big: "Büyük Can İksiri (+50 HP)",
    item_xp: "Tecrübe Kitabı (+50 XP)",
    default: "Varsayılan Tema (Temiz)",
    theme_medieval: "Orta Çağ Teması 🛡️", theme_cyberpunk: "Cyberpunk 2077 🤖",
    theme_space: "Derin Uzay 🌌", theme_zombie: "Zombi İstilası 🧟",
    theme_gta: "Şehir Efsanesi 🚔", theme_gow: "Kuzeyin Öfkesi 🪓", theme_elden: "Kadim Krallık 👑",

    rank_0: "Çaylak 🐣", rank_1: "Gözcü 👁️", rank_2: "Avcı 🏹", rank_3: "Savaşçı ⚔️",
    rank_4: "Usta 🏅", rank_5: "Usta Avcı 🥋", rank_6: "Seçilmiş Kişi ✨", rank_7: "Dil Muhafızı 🛡️",
    rank_8: "Kelime Bükücü 🌀", rank_9: "Efsane 🌟", rank_10: "Kadim 📜", rank_11: "Bilge 🧙‍♂️",
    rank_12: "Hükümdar 👑", rank_13: "Yarı Tanrı 🔱", rank_14: "Almanca Tanrısı ⚡"
  }
};

function t(key) {
  const lang = GameEngine.state.language || 'en';
  return TRANSLATIONS[lang][key] || key;
}

function getItemName(item) {
    if(item.id === 'potion_small') return t('item_potion_small');
    if(item.id === 'potion_big') return t('item_potion_big');
    if(item.id === 'xp_boost') return t('item_xp');
    return t(item.id) || item.name;
}

function getTranslatedRank(lvl) {
    if (lvl >= 100) return t('rank_14');
    if (lvl >= 90) return t('rank_13');
    if (lvl >= 80) return t('rank_12');
    if (lvl >= 70) return t('rank_11');
    if (lvl >= 60) return t('rank_10');
    if (lvl >= 50) return t('rank_9');
    if (lvl >= 40) return t('rank_8');
    if (lvl >= 35) return t('rank_7');
    if (lvl >= 30) return t('rank_6');
    if (lvl >= 25) return t('rank_5');
    if (lvl >= 20) return t('rank_4');
    if (lvl >= 15) return t('rank_3');
    if (lvl >= 10) return t('rank_2');
    if (lvl >= 5) return t('rank_1');
    return t('rank_0');
}

function updateSoundIcon() {
    const btn = document.getElementById('btn-sound-toggle');
    if (!btn) return;
    if (GameEngine.state.isMuted) { btn.innerText = '🔇'; btn.style.opacity = '0.5'; } 
    else { btn.innerText = '🔊'; btn.style.opacity = '1'; }
}

function updateLangIcon() {
    const btn = document.getElementById('btn-lang-toggle');
    if (!btn) return;
    btn.innerText = (GameEngine.state.language || 'en').toUpperCase();
}

// =========================================
// 2. ÇEVİRİ VE TERCÜMAN MOTORU
// =========================================
// ... (Mevcut kodlar) ...

// --- SENKRONİZASYON ---
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.hunterState) {
    const oldState = GameEngine.state; // Eski durumu al
    GameEngine.state = changes.hunterState.newValue;
    
    // YENİ EKLEME: Nemesis listesindeki değişiklikleri kontrol et
    const oldNemesisList = oldState.nemesisList || [];
    const newNemesisList = GameEngine.state.nemesisList || [];
    
    // Eğer listeler farklıysa, sayfadaki Nemesis etiketlerini güncelleyelim.
    if (oldNemesisList.length !== newNemesisList.length || !oldNemesisList.every(word => newNemesisList.includes(word))) {
        // Tüm Nemesis güncellemelerini tek bir temizlik ve yeniden işaretleme ile halledin
        cleanseAllNemesisTargets(newNemesisList);
    }
    
    const hud = document.getElementById('hunter-hud');
    if(hud) hud.remove(); // HUD'u sil
    createHUD(); // Yeniden yarat (Dil değişirse diye)
    
    updateHUD();
    updateRageVisuals();
    applyTheme();
    updateMinimizedVisuals();
    updateSoundIcon();
    updateLangIcon();

    // Pencereler açıksa yeniden render et
    const shopDrawer = document.getElementById('shop-drawer');
    const albumDrawer = document.getElementById('album-drawer');
    if (shopDrawer && shopDrawer.style.display === 'block') renderShopItems();
    if (albumDrawer && albumDrawer.style.display === 'block') renderAlbum();
  }
});

// YENİ FONKSİYON: Tüm Nemesis hedeflerini güncelleyen fonksiyon
function cleanseAllNemesisTargets(currentNemesisList) {
    document.querySelectorAll('.hunter-target').forEach(el => {
        try {
            // Güvenli çözümleme
            const data = safeDecode(el.getAttribute('data-secret'));
            
            if (currentNemesisList.includes(data.de)) {
                // Hâlâ Nemesis ise, '💀' ve 'nemesis' sınıfını koru.
                if (!el.classList.contains('nemesis')) el.classList.add('nemesis');
                if (!el.textContent.includes('💀')) el.textContent = `💀 ${el.textContent.replace(/⚔️|💀/g,'').trim()}`;
            } else {
                // Artık Nemesis değilse, '⚔️' ve normal görünüme geri dön.
                if (el.classList.contains('nemesis')) el.classList.remove('nemesis');
                if (!el.textContent.includes('⚔️')) el.textContent = `⚔️ ${el.textContent.replace(/⚔️|💀/g,'').trim()}`;
            }
        } catch (e) {
            // Hata durumunda sessizce geç
            console.error("Nemesis hedefi çözümlenemedi:", e);
        }
    });
}

// =========================================
// 2. ARAYÜZ YÖNETİMİ
// =========================================

// --- YENİ: TEMALI UYARI POP-UP'I ---
function showThemedAlert(message, callback) {
  // Önceki uyarıyı temizle
  const oldOverlay = document.getElementById('hunter-alert-overlay');
  if (oldOverlay) oldOverlay.remove();
  
  // Overlay oluştur (Yarı saydam arka plan)
  const overlay = document.createElement('div');
  overlay.id = 'hunter-alert-overlay';

  // Pop-up kutusunu oluştur
  const popup = document.createElement('div');
  popup.id = 'hunter-alert-popup';
  
  // Mesaj ve Kapat butonu
  popup.innerHTML = `
    <div style="font-size: 16px; font-weight: bold; margin-bottom: 5px;">${t('msg_congrats')}</div>
    <p>${message}</p>
    <button id="alert-close-btn">${t('popup_close')}</button>
  `;
  
  const closeBtn = popup.querySelector('#alert-close-btn');
  const closeAction = () => { 
    overlay.remove(); 
    if(callback) callback(); 
  };
  closeBtn.onclick = closeAction;

  overlay.appendChild(popup);
  document.body.appendChild(overlay);

  // Arka plana tıklayınca kapanma
  overlay.onclick = (e) => {
    if (e.target === overlay) {
      closeAction();
    }
  };
}


function applyTheme() {
  const hud = document.getElementById('hunter-hud');
  if (!hud) return;
  hud.classList.remove('theme_medieval', 'theme_cyberpunk', 'theme_space', 'theme_zombie', 'theme_gta', 'theme_gow', 'theme_elden');
  const active = GameEngine.state.activeTheme;
  if (active !== 'default') hud.classList.add(active);
}

function updateRageVisuals() {
  const combo = GameEngine.state.combo || 0;
  const hud = document.getElementById('hunter-hud');
  const badge = document.getElementById('combo-badge');
  const targets = document.querySelectorAll('.hunter-target');
  if (!badge) return;

  if (combo > 1) {
    badge.style.display = 'block';
    const multiplier = GameEngine.getMultiplier ? GameEngine.getMultiplier() : 1;
    badge.innerText = `x${multiplier} COMBO`;
  } else {
    badge.style.display = 'none';
  }

  if (combo >= 10) {
    hud.classList.add('rage-active');
    badge.style.backgroundColor = "#3b82f6";
    badge.innerText = "⚡ RAGE ⚡";
    targets.forEach(t => t.classList.add('rage-mode'));
  } else {
    hud.classList.remove('rage-active');
    badge.style.backgroundColor = "#ef4444";
    targets.forEach(t => t.classList.remove('rage-mode'));
  }
}

function updateMinimizedVisuals() {
    const hud = document.getElementById('hunter-hud');
    const btnMin = document.getElementById('btn-minimize');
    const btnInfo = document.getElementById('btn-info-toggle');
    const btnSound = document.getElementById('btn-sound-toggle');
    const btnLang = document.getElementById('btn-lang-toggle'); 
    const shopDrawer = document.getElementById('shop-drawer');
    const albumDrawer = document.getElementById('album-drawer');
    const infoDrawer = document.getElementById('info-drawer');

    if (!hud) return;

    if (GameEngine.state.isMinimized) {
        hud.classList.add('hud-minimized');
        document.body.classList.add('game-paused');
        
        if(btnMin) btnMin.style.display = 'none';
        if(btnInfo) btnInfo.style.display = 'none';
        if(btnSound) btnSound.style.display = 'none';
        if(btnLang) btnLang.style.display = 'none';
        
        if(shopDrawer) shopDrawer.style.display = 'none';
        if(albumDrawer) albumDrawer.style.display = 'none';
        if(infoDrawer) infoDrawer.style.display = 'none';
        
    } else {
        hud.classList.remove('hud-minimized');
        document.body.classList.remove('game-paused');
        
        if(btnMin) btnMin.style.display = 'flex';
        if(btnInfo) btnInfo.style.display = 'flex';
        if(btnSound) btnSound.style.display = 'flex';
        if(btnLang) btnLang.style.display = 'flex';
    }
}

function createHUD() {
  if (document.getElementById('hunter-hud')) return;
  const hud = document.createElement('div');
  hud.id = 'hunter-hud';
  
  hud.innerHTML = `
    <button id="btn-minimize" title="Minimize">✕</button>
    <button id="btn-lang-toggle" title="Language">EN</button>
    <button id="btn-sound-toggle" title="Sound">🔊</button>
    <button id="btn-info-toggle" title="Guide">?</button>

    <div id="combo-badge" style="display:none;">x1 COMBO</div>

    <div id="album-drawer" style="display:none;">
        <div style="text-align:center; font-weight:bold; color:#fbbf24;">${t('album_title')}</div>
        <div style="font-size:10px; color:#aaa; text-align:center; margin-bottom:5px;">${t('album_sub')}</div>
        <div class="album-progress"><div id="album-progress-bar" class="album-progress-bar"></div></div>
        <div style="text-align:center; font-size:10px; margin-bottom:10px;" id="album-stats">0 / 0</div>
        <div id="album-grid" class="album-grid"></div>
    </div>

    <div id="shop-drawer">
      <div style="text-align:center; font-weight:bold; color:#fbbf24; margin-bottom:5px;">${t('market_title')}</div>
      <div id="shop-list"></div>
    </div>

    <div class="hud-row">
      <span class="hud-title" style="color:#fbbf24; font-weight:bold;" id="hud-rank">${GameEngine.state.rank}</span> 
      <div style="display:flex; gap:5px;">
        <button id="btn-toggle-album" style="background:rgba(255,255,255,0.1); border:1px solid rgba(255,255,255,0.2); color:white; cursor:pointer; font-size:10px; padding:2px 5px; border-radius:4px;">${t('btn_album')}</button>
        <button id="btn-toggle-shop" style="background:rgba(255,255,255,0.1); border:1px solid rgba(255,255,255,0.2); color:white; cursor:pointer; font-size:10px; padding:2px 5px; border-radius:4px;">${t('btn_market')}</button>
      </div>
    </div>
    <div class="hud-row" style="font-size:12px;">
      <span>${t('label_gold')}: <span id="hud-gold" style="color:#fbbf24">0</span></span>
      <span>${t('label_lvl')} <span id="hud-lvl">1</span></span>
    </div>
    <div class="bar-container"><div id="xp-bar"></div></div>
    <div class="hud-row" style="margin-top:5px; font-size:12px;">
      <span>${t('label_hp')}</span> <span id="hud-hp-text">100/100</span>
    </div>
    <div class="bar-container"><div id="hp-bar"></div></div>
    
    <div id="info-drawer">
        <div class="info-header">${t('info_header')}</div>
        
        <div class="info-title">${t('info_how')}</div>
        ${t('info_how_desc')}
        
        <div class="info-title">${t('info_rage')}</div>
        ${t('info_rage_desc')}
        
        <div class="info-title">${t('info_nem')}</div>
        ${t('info_nem_desc')}
        
        <div class="info-title">${t('info_boss')}</div>
        ${t('info_boss_desc')}

        <div class="donate-section">
            <a href="https://www.buymeacoffee.com/boranaktas" target="_blank">
                ${t('info_donate')}
            </a>
        </div>
    </div>
    
  `;
  document.body.appendChild(hud);

  const btnMin = document.getElementById('btn-minimize');
  const btnSound = document.getElementById('btn-sound-toggle');
  const btnInfo = document.getElementById('btn-info-toggle');
  const btnLang = document.getElementById('btn-lang-toggle');
  const albumDrawer = document.getElementById('album-drawer');
  const shopDrawer = document.getElementById('shop-drawer');
  const infoDrawer = document.getElementById('info-drawer');
  const btnAlbum = document.getElementById('btn-toggle-album');
  const btnShop = document.getElementById('btn-toggle-shop');

  // DİL DEĞİŞTİRME BUTONU (YENİLENDİ: ANLIK SAYFA TARAMASI)
  btnLang.onclick = (e) => {
      e.stopPropagation();
      const current = GameEngine.state.language || 'en';
      GameEngine.state.language = (current === 'en') ? 'tr' : 'en';
      GameEngine.saveState();

      // --- KRİTİK EKLEME: DİL DEĞİŞİNCE SAYFAYI YENİDEN TARA ---
      unwrapAllTargets(); // Önceki dildeki kılıçları temizle
      huntWordsInNode(document.body); // Yeni dildeki kelimeleri bul
  };

  btnSound.onclick = (e) => { e.stopPropagation(); GameEngine.state.isMuted = !GameEngine.state.isMuted; GameEngine.saveState(); updateSoundIcon(); };
  btnMin.onclick = (e) => { e.stopPropagation(); GameEngine.state.isMinimized = true; GameEngine.saveState(); updateMinimizedVisuals(); };
  hud.onclick = (e) => { if (GameEngine.state.isMinimized) { GameEngine.state.isMinimized = false; GameEngine.saveState(); updateMinimizedVisuals(); } };
  
  btnInfo.onclick = (e) => { e.stopPropagation(); toggleDrawer(infoDrawer, [shopDrawer, albumDrawer]); btnInfo.innerText = infoDrawer.style.display === 'block' ? 'X' : '?'; };
  btnAlbum.onclick = (e) => { e.stopPropagation(); toggleDrawer(albumDrawer, [shopDrawer, infoDrawer]); if(albumDrawer.style.display==='block') renderAlbum(); };
  btnShop.onclick = (e) => { e.stopPropagation(); toggleDrawer(shopDrawer, [albumDrawer, infoDrawer]); if(shopDrawer.style.display==='block') renderShopItems(); };

  document.getElementById('shop-list').addEventListener('click', (e) => {
    if (e.target.classList.contains('shop-btn')) {
      const id = e.target.getAttribute('data-id');
      const action = e.target.getAttribute('data-action');
      if (action === 'buy') {
        const result = GameEngine.buyItem(id);
        // alert(t(result.msgKey)); // KALDIRILDI
        showThemedAlert(t(result.msgKey)); // YENİ: TEMALI POP-UP
        if (result.success) { 
            updateHUD(); 
            renderShopItems(); 
            if (result.bossReady) { 
                shopDrawer.style.display = 'none'; 
                startBossFight(); 
            } 
        }
      } else if (action === 'equip') {
        GameEngine.equipTheme(id); applyTheme(); renderShopItems();
      }
    }
  });
  updateSoundIcon(); updateLangIcon(); updateMinimizedVisuals();
}

function toggleDrawer(target, others) {
    if(target.style.display === 'block') target.style.display = 'none';
    else { others.forEach(d => d.style.display = 'none'); target.style.display = 'block'; }
}

function renderAlbum() {
    const container = document.getElementById('album-grid');
    const collected = GameEngine.state.collectedWords || [];
    const totalWords = WORD_DATABASE.length;
    const foundCount = collected.length;
    document.getElementById('album-stats').innerText = `${foundCount} / ${totalWords} (%${Math.floor((foundCount/totalWords)*100)})`;
    document.getElementById('album-progress-bar').style.width = `${(foundCount/totalWords)*100}%`;

    let html = '';
    // Albüm çevirisi de dile göre değişsin
    const lang = GameEngine.state.language || 'en';
    
    WORD_DATABASE.forEach(word => {
        const isUnlocked = collected.includes(word.de);
        const meaning = lang === 'en' ? (word.en || word.tr) : word.tr;

        if (isUnlocked) {
            html += `<div class="word-card unlocked"><div style="font-weight:bold; color:#fbbf24;">${word.art.toUpperCase()}</div><div style="font-size:14px;">${word.de}</div><div style="color:#ccc; font-size:10px;">(${meaning})</div></div>`;
        } else {
            html += `<div class="word-card locked"><div style="font-weight:bold;">???</div><div style="font-size:14px;">???</div><div style="font-size:10px;">${t('txt_locked')}</div></div>`;
        }
    });
    container.innerHTML = html;
}

function renderShopItems() {
  const container = document.getElementById('shop-list');
  const s = GameEngine.state;
  let inventoryHTML = '', marketHTML = '', hasInventoryItem = false;
  GameEngine.shopItems.forEach(item => {
    let btnHTML = '';
    const itemName = getItemName(item);
    if (item.type === 'theme') {
      if (s.activeTheme === item.id) {
        btnHTML = `<button class="shop-btn active">${t('btn_active')}</button>`;
        hasInventoryItem = true;
        inventoryHTML += createItemRow(itemName, btnHTML);
      } else if (s.inventory.includes(item.id)) {
        btnHTML = `<button class="shop-btn equip" data-id="${item.id}" data-action="equip">${t('btn_equip')}</button>`;
        hasInventoryItem = true;
        inventoryHTML += createItemRow(itemName, btnHTML);
      } else {
        btnHTML = `<button class="shop-btn" data-id="${item.id}" data-action="buy">${item.price} G</button>`;
        marketHTML += createItemRow(itemName, btnHTML);
      }
    } else {
      btnHTML = `<button class="shop-btn" data-id="${item.id}" data-action="buy">${item.price} G</button>`;
      marketHTML += createItemRow(itemName, btnHTML);
    }
  });
  let finalHTML = '';
  if (hasInventoryItem) finalHTML += `<div class="inventory-header">${t('inventory')}</div>${inventoryHTML}`;
  finalHTML += `<div class="inventory-header">${t('market_sec')}</div>${marketHTML}`;
  container.innerHTML = finalHTML;
}

function createItemRow(name, btnHTML) { return `<div class="shop-item"><span>${name}</span>${btnHTML}</div>`; }

function updateHUD() {
  const s = GameEngine.state;
  document.getElementById('hud-lvl').innerText = s.level;
  document.getElementById('hud-rank').innerText = getTranslatedRank(s.level); 
  document.getElementById('hud-gold').innerText = s.gold;
  document.getElementById('hud-hp-text').innerText = `${s.hp}/${s.maxHp}`;
  document.getElementById('hp-bar').style.width = `${(s.hp / s.maxHp) * 100}%`;
  document.getElementById('xp-bar').style.width = `${(s.xp / s.maxXp) * 100}%`;
}

// --- TEMİZLİK FONKSİYONU (DİL DEĞİŞİMİ İÇİN) ---
// Bu fonksiyon sayfadaki mevcut kılıçları (hunter-target) kaldırıp eski haline getirir.
function unwrapAllTargets() {
    const targets = document.querySelectorAll('.hunter-target');
    targets.forEach(target => {
        // İkonları (⚔️ 💀 ✅) temizle
        const rawText = target.textContent.replace(/⚔️|💀|✅/g, '').trim();
        
        // Sadece metni içeren bir text node oluştur
        const textNode = document.createTextNode(rawText);
        
        // Span'ı text node ile değiştir (Kılıç gider, yazı kalır)
        target.parentNode.replaceChild(textNode, target);
    });
    // DOM'u birleştir (Parçalanmış text node'ları düzeltir)
    document.body.normalize();
}

// =========================================
// 3. AVLANMA MANTIĞI
// =========================================
function huntWordsInNode(rootNode) {
  const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT, {
    acceptNode: function(node) {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'BUTTON', 'A'].includes(node.parentNode.nodeName)) return NodeFilter.FILTER_REJECT;
      if (node.parentNode.isContentEditable || (node.parentNode.classList && node.parentNode.classList.contains('hunter-target'))) return NodeFilter.FILTER_REJECT;
      if (node.parentNode.closest('#boss-overlay') || node.parentNode.closest('#hunter-hud') || node.parentNode.closest('.hunter-popup') || node.parentNode.closest('#hunter-alert-overlay')) return NodeFilter.FILTER_REJECT; // UYARI: Yeni pop-up'ı da ignore et
      if (node.nodeValue.trim().length === 0) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodesToReplace = [];
  while (walker.nextNode()) nodesToReplace.push(walker.currentNode);
  const SPAWN_CHANCE = 0.6;
  const lang = GameEngine.state.language || 'en'; // Dil kontrolü
  const shuffledDB = WORD_DATABASE.sort(() => 0.5 - Math.random());

  nodesToReplace.forEach(node => {
    let text = node.nodeValue;
    const originalText = text;
    let matchFound = false;
    for (let word of shuffledDB) {
      
      // --- DİNAMİK KELİME SEÇİMİ ---
      // Dil EN ise İngilizce karşılığı, TR ise Türkçe karşılığı ara
      const searchWord = lang === 'en' ? word.en : word.tr;
      if (!searchWord) continue; // Eğer o dilde karşılığı yoksa atla

      const regex = new RegExp(`(?<![a-zA-ZçğıöşüÇĞİÖŞÜ])${searchWord}(?![a-zA-ZçğıöşüÇĞİÖŞÜ])`, 'gi');
      if (regex.test(text)) {
        if (Math.random() > SPAWN_CHANCE) continue;
        const fragment = document.createDocumentFragment();
        let lastIndex = 0;
        text.replace(regex, (match, offset) => {
            fragment.appendChild(document.createTextNode(originalText.substring(lastIndex, offset)));
            const span = document.createElement('span');
            span.className = 'hunter-target';
            if (GameEngine.state.combo >= 10) span.classList.add('rage-mode');
            if (GameEngine.isNemesis(word.de)) {
                span.classList.add('nemesis');
                span.textContent = `💀 ${match.toUpperCase()}`;
            } else {
                span.textContent = `⚔️ ${match.toUpperCase()}`;
            }
            span.setAttribute('data-secret', safeEncode(word));
            fragment.appendChild(span);
            lastIndex = offset + match.length;
            matchFound = true;
        });
        fragment.appendChild(document.createTextNode(originalText.substring(lastIndex)));
        if (matchFound && node.parentNode) {
            node.parentNode.replaceChild(fragment, node);
            break; 
        }
      }
    }
  });
}
function observeChanges() {
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => { if (node.nodeType === 1) huntWordsInNode(node); });
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
}
document.addEventListener('click', function(e) {
  let targetElement = e.target;
  if (targetElement.nodeType === 3) targetElement = targetElement.parentNode;
  const target = targetElement.closest('.hunter-target');
  if (target) {
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    const oldPopup = document.querySelector('.hunter-popup');
    if(oldPopup) oldPopup.remove();
    try {
      const data = safeDecode(target.getAttribute('data-secret'));
      createBattlePopup(e.pageX, e.pageY, data, target);
    } catch (err) { console.error(err); }
    return false;
  }
}, true);

function speakGerman(text) {
  if (GameEngine.state.isMuted) return;
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'de-DE'; utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }
}

function createBattlePopup(x, y, wordData, targetElement) {
  const popup = document.createElement('div');
  popup.className = 'hunter-popup';
  popup.style.cssText = `left:${x}px; top:${y+20}px; display:flex; flex-direction:column; align-items:center; gap:10px; background:white; padding:15px; border-radius:12px; box-shadow:0 10px 50px rgba(0,0,0,0.6); z-index:2147483647; border:2px solid #334155; min-width:160px; color:black; font-family:sans-serif; position:absolute;`;
  
  popup.innerHTML = `<div style="text-align:center;"><div style="font-size:12px; color:#64748b;">${t('popup_q')}</div><div style="font-size:20px; font-weight:800; color:#0f172a; margin:5px 0;"><span style="color:#ef4444">?</span> ${wordData.de}</div></div>`;
  
  const btnContainer = document.createElement('div');
  btnContainer.style.display = 'flex';
  btnContainer.style.gap = '8px';

  ['der', 'die', 'das'].forEach(art => {
    const btn = document.createElement('button');
    btn.innerText = art.toUpperCase();
    btn.style.cssText = `border:none; padding:8px 12px; color:white; border-radius:4px; cursor:pointer; font-weight:bold; background-color: ${art === 'der' ? '#2563eb' : art === 'die' ? '#dc2626' : '#16a34a'};`;
    
    btn.onclick = () => {
      const isNemesis = GameEngine.isNemesis(wordData.de);
      if (art === wordData.art) {
        speakGerman(`${art} ${wordData.de}`);
        const isNewDiscovery = GameEngine.unlockWord(wordData.de);
        const multiplier = GameEngine.getMultiplier ? GameEngine.getMultiplier() : 1;
        GameEngine.incrementCombo && GameEngine.incrementCombo();
        let xpGain = (wordData.xp || 10) * multiplier;
        let goldGain = 5 * multiplier;
        let msg = "";
        if (isNemesis) {
            xpGain *= 3; goldGain *= 3;
            GameEngine.state.gold += (goldGain - 5);
            GameEngine.defeatNemesis(wordData.de);
            cleansePage(wordData.de); 
            msg = t('msg_nemesis_kill');
        }
        if (goldGain > 5) GameEngine.state.gold += (goldGain - 5);
        if (isNewDiscovery) msg += t('msg_new_word');
        const result = GameEngine.gainXp(xpGain);
        targetElement.outerHTML = `<span style="color:#16a34a; font-weight:bold;">✅ ${wordData.art} ${wordData.de}</span>`;
        createFloatingText(x, y, `+${xpGain} XP | +${goldGain} G ${isNemesis ? "🔥" : ""} ${multiplier > 1 ? "(x"+multiplier+")" : ""}`, isNemesis ? "#ef4444" : "#16a34a");
        playSound('success'); 
        popup.remove(); updateHUD(); updateRageVisuals();
        if (result === "BOSS_READY") { startBossFight(); return; }
        // if (msg) alert(`${t('msg_congrats')} ${msg}`); // KALDIRILDI
        if (msg) showThemedAlert(msg); // YENİ: TEMALI POP-UP
      } else {
        if(GameEngine.resetCombo) GameEngine.resetCombo();
        const isNew = GameEngine.addNemesis(wordData.de);
        infectPage(wordData.de);
        const status = GameEngine.takeDamage(15);
        createFloatingText(x, y, "-15 HP", "#ef4444");
        playSound('fail'); 
        popup.remove(); updateHUD(); updateRageVisuals();
        // if (isNew) alert(t('msg_nemesis_add')); // KALDIRILDI
        if (isNew) showThemedAlert(t('msg_nemesis_add')); // YENİ: TEMALI POP-UP
        if (status === "DEAD") { 
            // alert(t('msg_dead')); location.reload(); // KALDIRILDI
            showThemedAlert(t('msg_dead'), () => location.reload()); // YENİ: TEMALI POP-UP + Callback
        }
      }
    };
    btnContainer.appendChild(btn);
  });
  popup.appendChild(btnContainer);
  document.body.appendChild(popup);
  setTimeout(() => { document.addEventListener('click', function close(e) { if(!popup.contains(e.target) && e.target !== targetElement) { popup.remove(); document.removeEventListener('click', close); } }); }, 100);
}

// --- DOM GÜNCELLEME YARDIMCILARI ---
function infectPage(germanWord) {
  document.querySelectorAll('.hunter-target').forEach(el => {
    if (el.textContent.includes('✅')) return;
    try {
      const data = safeDecode(el.getAttribute('data-secret'));
      if (data.de === germanWord) {
        el.classList.add('nemesis');
        el.textContent = `💀 ${el.textContent.replace(/⚔️|💀/g,'').trim()}`;
      }
    } catch (e) {}
  });
}
function cleansePage(germanWord) {
  document.querySelectorAll('.hunter-target.nemesis').forEach(el => {
    try {
      const data = safeDecode(el.getAttribute('data-secret'));
      if (data.de === germanWord) {
        el.classList.remove('nemesis');
        el.textContent = `⚔️ ${el.textContent.replace(/⚔️|💀/g,'').trim()}`;
      }
    } catch (e) {}
  });
}
function createFloatingText(x, y, text, color) {
  const el = document.createElement('div');
  el.innerText = text;
  el.style.cssText = `position:absolute; left:${x}px; top:${y}px; color:${color}; font-weight:bold; pointer-events:none; transition:all 1s ease; z-index:2147483647; font-size:14px; text-shadow:1px 1px 0 white; background:rgba(255,255,255,0.9); padding:4px 8px; border-radius:4px; border:1px solid #ccc;`;
  document.body.appendChild(el);
  setTimeout(() => { el.style.top = (y - 50) + 'px'; el.style.opacity = 0; }, 50);
  setTimeout(() => el.remove(), 1000);
}



// --- BOSS SAVAŞI (ÇEVİRİLİ) ---
// =========================================
// 5. BOSS SAVAŞI SİSTEMİ (GÜNCEL TASARIM)
// =========================================
let bossState = { currentRound: 0, maxRounds: 3, words: [] };

function startBossFight() {
  const allWords = WORD_DATABASE.sort(() => 0.5 - Math.random());
  bossState.words = allWords.slice(0, 3);
  bossState.currentRound = 0;

  playSound('boss'); 

  const overlay = document.createElement('div');
  overlay.id = 'boss-overlay';
  // HTML Güncellendi: Inline stiller yerine CSS sınıfları kullanıldı
  overlay.innerHTML = `
    <div id="boss-card">
      <div class="boss-avatar">👹</div>
      <h2>${t('boss_name')}</h2>
      <p>${t('boss_desc')}</p>
      
      <div class="boss-health-container">
        <div class="boss-heart" id="bh-1"></div>
        <div class="boss-heart" id="bh-2"></div>
        <div class="boss-heart" id="bh-3"></div>
      </div>
      
      <div id="boss-content">
        <div style="margin: 30px 0; font-size: 18px;">${t('boss_ready')}</div>
        <button id="start-boss-btn" class="boss-opt-btn" style="width:100%; background:#ef4444 !important; border-color:#ef4444 !important;">${t('boss_start')}</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  
  document.getElementById('start-boss-btn').addEventListener('click', nextBossRound);
}

function nextBossRound() {
  const contentDiv = document.getElementById('boss-content');
  
  // ZAFER EKRANI
  if (bossState.currentRound >= bossState.maxRounds) {
    contentDiv.innerHTML = `
      <h1 style="color:#4ade80; font-size:40px; margin-bottom:10px;">${t('victory')}</h1>
      <p style="color:#fff;">${t('victory_desc')}</p>
      <button id="claim-reward-btn" class="boss-opt-btn" style="background:#16a34a !important; margin-top:20px;">${t('reward_btn')}</button>
    `;
    document.getElementById('claim-reward-btn').onclick = () => finishBoss(true);
    return;
  }

  const word = bossState.words[bossState.currentRound];
  bossState.currentRound++;

  // --- DİL MANTIĞI (SENİN KODUN) ---
  const lang = GameEngine.state.language || 'en';
  const meaning = lang === 'en' ? (word.en || word.tr) : word.tr;
  // ---------------------------------

  // SORU EKRANI (HTML GÜNCELLENDİ)
  contentDiv.innerHTML = `
    <div style="font-size:13px; color:#6b7280; margin-bottom:5px; letter-spacing:1px;">
       ${bossState.currentRound} / 3
    </div>
    
    <div class="boss-question shake-anim">
      <span class="boss-word-de">${word.de}</span>
      <div class="boss-word-tr">(${meaning})</div>
    </div>
    
    <div class="boss-btn-group">
      <button id="boss-btn-der" class="boss-opt-btn">DER</button>
      <button id="boss-btn-die" class="boss-opt-btn">DIE</button>
      <button id="boss-btn-das" class="boss-opt-btn">DAS</button>
    </div>
  `;

  // NOT: Eski koddaki 'btns.forEach' döngüsünü kaldırdık çünkü stiller artık CSS'ten (styles.css) geliyor.
  // Tıklama olayları aynen devam ediyor:

  document.getElementById('boss-btn-der').onclick = () => checkBossAnswer(word.art, 'der');
  document.getElementById('boss-btn-die').onclick = () => checkBossAnswer(word.art, 'die');
  document.getElementById('boss-btn-das').onclick = () => checkBossAnswer(word.art, 'das');
}

function checkBossAnswer(correctArt, selectedArt) {
  if (correctArt === selectedArt) {
    const word = bossState.words[bossState.currentRound - 1];
    GameEngine.unlockWord(word.de);
    playSound('success');
    nextBossRound();
  } else {
    const contentDiv = document.getElementById('boss-content');
    contentDiv.innerHTML = `<h1 style="color:#ef4444; font-size:40px;">${t('defeat')}</h1><p>${t('correct_ans')} <b>${correctArt.toUpperCase()}</b></p><p>${t('defeat_desc')}</p><button id="boss-fail-btn" style="background:#333; color:white; border:none; padding:10px 20px; font-weight:bold; cursor:pointer;">${t('escape_btn')}</button>`;
    document.getElementById('boss-card').classList.add('shake-anim');
    playSound('fail'); 
    document.getElementById('boss-fail-btn').onclick = () => finishBoss(false);
  }
}

function finishBoss(isVictory) {
  if (isVictory) {
    GameEngine.completeBossFight();
    playSound('levelup'); 
    // alert(t('msg_boss_win')); // KALDIRILDI
    showThemedAlert(t('msg_boss_win')); // YENİ: TEMALI POP-UP
  } else {
    const result = GameEngine.failBossFight();
    if (result === "DEAD") { 
        // alert(t('msg_dead')); location.reload(); // KALDIRILDI
        showThemedAlert(t('msg_dead'), () => location.reload()); // YENİ: TEMALI POP-UP + Callback
    }
  }
  document.getElementById('boss-overlay').remove();
  updateHUD();
}
