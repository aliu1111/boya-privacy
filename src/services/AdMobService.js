import { AdMob, BannerAdSize, BannerAdPosition, BannerAdPluginEvents, AdMobBannerSize } from '@capacitor-community/admob';
import { Capacitor } from '@capacitor/core';

class AdMobService {
  constructor() {
    this.initialized = false;
    this.bannerVisible = false;
    this.lastInterstitialTime = 0;
    this.interstitialMinInterval = 45000; // Minimum 45 saniye aralık (daha kısa)
    this.sessionStartTime = Date.now();
    this.interstitialReady = false;
    this.preparingInterstitial = false;
    
    // ✅ GERÇEK REKLAM KODLARI
    this.adIds = {
      banner: 'ca-app-pub-5109113020232719/9549020366', // Banner Reklam
      interstitial: 'ca-app-pub-5109113020232719/6922857021' // Geçiş (Interstitial) Reklam
    };
    this.appId = 'ca-app-pub-5109113020232719~2907590396'; // Uygulama Kimliği
    
    // 🔒 ORIENTATION LOCk: AndroidManifest.xml'de AdActivity sensorLandscape olarak ayarlandı
    // DİKEY (PORTRAIT) REKLAMLAR ASLA ÇIKMAZ - SADECE YATAY (LANDSCAPE)
  }

  async initialize() {
    if (this.initialized) {
      console.log('⚠️ AdMob already initialized');
      return;
    }
    
    if (!Capacitor.isNativePlatform()) {
      console.log('🌐 Not on native platform, skipping AdMob initialization');
      return;
    }

    console.log('🚀 Initializing AdMob...');
    
    try {
      await AdMob.initialize({
        requestTrackingAuthorization: true,
        testingDevices: [],
        initializeForTesting: false // ✅ GERÇEK REKLAMLAR - TÜM REKLAMLAR
      });
      
      this.initialized = true;
      console.log('✅ AdMob initialized successfully');
      console.log('📝 Banner ID:', this.adIds.banner);
      console.log('📝 Interstitial ID:', this.adIds.interstitial);
      
      // İlk interstitial reklamı hemen hazırla
      setTimeout(() => {
        console.log('🎯 Starting to prepare first interstitial ad...');
        this.prepareInterstitial();
      }, 1000);
    } catch (error) {
      console.error('❌ AdMob initialization error:', error);
    }
  }

  async showBanner() {
    if (!Capacitor.isNativePlatform()) {
      console.log('Not on native platform, skipping banner');
      return;
    }
    
    if (!this.initialized || this.bannerVisible) {
      return;
    }

    try {
      await AdMob.showBanner({
        adId: this.adIds.banner,
        adSize: BannerAdSize.BANNER, // Standart 320x50 banner (en küçük)
        position: BannerAdPosition.TOP_CENTER,
        margin: 0, // Margin sıfır
        isTesting: false // ✅ GERÇEK REKLAMLAR
      });
      
      this.bannerVisible = true;
      console.log('✅ Banner ad shown (Real ads only)');
    } catch (error) {
      // Reklam yüklenemezse sessizce geç (test reklamı gösterme)
      console.log('⚠️ Banner ad not available yet, skipping (no test ads)');
    }
  }

  async hideBanner() {
    if (!Capacitor.isNativePlatform()) {
      return;
    }
    
    if (!this.initialized || !this.bannerVisible) {
      return;
    }

    try {
      await AdMob.hideBanner();
      this.bannerVisible = false;
      console.log('Banner ad hidden');
    } catch (error) {
      console.error('Hide banner error:', error);
    }
  }

  async removeBanner() {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    try {
      await AdMob.removeBanner();
      this.bannerVisible = false;
      console.log('Banner ad removed');
    } catch (error) {
      console.error('Remove banner error:', error);
    }
  }

  canShowInterstitial() {
    const now = Date.now();
    const timeSinceLastAd = now - this.lastInterstitialTime;
    
    // İlk reklam için bekleme yok - hemen gösterebilir
    if (this.lastInterstitialTime === 0) {
      return true;
    }
    
    // Reklamlar arası sadece 30 saniye bekle (daha kısa)
    return timeSinceLastAd >= 30000;
  }

  async prepareInterstitial() {
    if (!this.initialized) {
      console.log('⚠️ Cannot prepare: AdMob not initialized');
      return;
    }
    
    if (!Capacitor.isNativePlatform()) {
      console.log('⚠️ Cannot prepare: Not on native platform');
      return;
    }
    
    if (this.preparingInterstitial) {
      console.log('⏳ Already preparing interstitial ad...');
      return;
    }

    this.preparingInterstitial = true;
    console.log('🔄 Preparing interstitial ad...');
    
    try {
      // Timeout ile güvenli hazırlık - max 10 saniye
      const preparePromise = AdMob.prepareInterstitial({
        adId: this.adIds.interstitial,
        isTesting: false // ✅ GERÇEK REKLAMLAR
      });
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Prepare timeout')), 10000)
      );
      
      await Promise.race([preparePromise, timeoutPromise]);
      
      this.interstitialReady = true;
      this.preparingInterstitial = false;
      console.log('✅ Interstitial ad prepared and ready!');
    } catch (error) {
      console.error('❌ Prepare interstitial error:', error);
      this.interstitialReady = false;
      this.preparingInterstitial = false;
      // Hata durumunda 15 saniye sonra tekrar dene
      console.log('🔄 Will retry in 15 seconds...');
      setTimeout(() => this.prepareInterstitial(), 15000);
    }
  }

  async showInterstitial() {
    if (!this.initialized || !Capacitor.isNativePlatform()) {
      console.log('❌ AdMob not initialized or not on native platform');
      return false;
    }

    if (!this.canShowInterstitial()) {
      console.log('⏰ Interstitial ad cooldown active (30s between ads)');
      return false;
    }

    try {
      // Reklam hazır değilse önce hazırla
      if (!this.interstitialReady && !this.preparingInterstitial) {
        console.log('🔄 Preparing interstitial ad on demand...');
        await this.prepareInterstitial();
        
        // Hazırlama başarısızsa çık
        if (!this.interstitialReady) {
          console.log('❌ Failed to prepare interstitial ad');
          return false;
        }
      }

      // Hala hazır değilse (preparing durumunda) bekle
      if (!this.interstitialReady) {
        console.log('⏳ Interstitial ad is being prepared, please wait...');
        return false;
      }

      console.log('▶️ Showing interstitial ad...');
      
      // Timeout ile güvenli reklam gösterimi - max 5 saniye
      const showPromise = AdMob.showInterstitial();
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Ad timeout')), 5000)
      );
      
      await Promise.race([showPromise, timeoutPromise]);
      
      this.lastInterstitialTime = Date.now();
      this.interstitialReady = false;
      console.log('✅ Interstitial ad shown successfully (Real ads only)');
      
      // Bir sonraki reklam için hazırla (3 saniye sonra)
      setTimeout(() => this.prepareInterstitial(), 3000);
      return true;
    } catch (error) {
      // Reklam yüklenemezse sessizce geç (test reklamı gösterme)
      console.log('⚠️ Interstitial ad not available yet, skipping (no test ads)');
      this.interstitialReady = false;
      // Hata durumunda tekrar hazırla
      setTimeout(() => this.prepareInterstitial(), 5000);
      return false;
    }
  }

  // Random interstitial gösterimi
  async showInterstitialRandomly(probability = 0.5) {
    if (!Capacitor.isNativePlatform()) {
      console.log('🌐 Not on native platform, skipping interstitial');
      return false;
    }
    
    const random = Math.random();
    console.log(`🎲 Random: ${random.toFixed(2)} vs Probability: ${probability.toFixed(2)}`);
    
    if (random < probability) {
      console.log('✅ Random check passed, attempting to show interstitial...');
      return await this.showInterstitial();
    }
    
    console.log('⏭️ Random check failed, skipping interstitial this time');
    return false;
  }

  // Belirli bir süre sonra interstitial göster
  scheduleInterstitial(delay = 60000) {
    if (!Capacitor.isNativePlatform()) {
      return null;
    }
    
    if (!this.canShowInterstitial()) {
      return null;
    }

    return setTimeout(async () => {
      try {
        await this.showInterstitialRandomly(0.7);
      } catch (error) {
        console.log('Scheduled interstitial error (ignored):', error);
      }
    }, delay);
  }
}

export default new AdMobService();

