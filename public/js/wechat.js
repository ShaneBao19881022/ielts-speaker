// WeChat JS-SDK Integration
const WeChat = {
  config: {
    appId: '', // 微信公众号 AppID
    timestamp: '',
    nonceStr: '',
    signature: ''
  },
  isInWeChat: false,
  isReady: false,

  // Check if running in WeChat browser
  checkEnvironment() {
    this.isInWeChat = typeof wx !== 'undefined' && typeof wx.config !== 'undefined';
    return this.isInWeChat;
  },

  // Initialize WeChat JS-SDK
  async init(config) {
    if (!this.checkEnvironment()) {
      console.log('Not in WeChat browser');
      return false;
    }

    this.config = config;

    return new Promise((resolve, reject) => {
      wx.config({
        appId: config.appId,
        timestamp: config.timestamp,
        nonceStr: config.nonceStr,
        signature: config.signature,
        jsApiList: [
          'startRecord',
          'stopRecord',
          'playVoice',
          'pauseVoice',
          'stopVoice',
          'uploadVoice',
          'downloadVoice',
          'onVoiceRecordEnd',
          'chooseImage',
          'previewImage'
        ]
      });

      wx.ready(() => {
        this.isReady = true;
        console.log('WeChat JS-SDK ready');
        resolve(true);
      });

      wx.error((res) => {
        console.error('WeChat config error:', res);
        reject(res);
      });
    });
  },

  // Start recording
  startRecord() {
    return new Promise((resolve, reject) => {
      if (!this.isInWeChat || !this.isReady) {
        reject(new Error('WeChat not available'));
        return;
      }

      wx.startRecord({
        success: () => resolve(),
        fail: (res) => reject(res)
      });
    });
  },

  // Stop recording and get local ID
  stopRecord() {
    return new Promise((resolve, reject) => {
      if (!this.isInWeChat || !this.isReady) {
        reject(new Error('WeChat not available'));
        return;
      }

      wx.stopRecord({
        success: (res) => resolve(res.localId),
        fail: (res) => reject(res)
      });
    });
  },

  // Play voice
  playVoice(localId) {
    return new Promise((resolve, reject) => {
      if (!this.isInWeChat || !this.isReady) {
        reject(new Error('WeChat not available'));
        return;
      }

      wx.playVoice({
        localId: localId,
        success: () => resolve(),
        fail: (res) => reject(res)
      });
    });
  },

  // Pause voice
  pauseVoice(localId) {
    return new Promise((resolve, reject) => {
      if (!this.isInWeChat || !this.isReady) {
        reject(new Error('WeChat not available'));
        return;
      }

      wx.pauseVoice({
        localId: localId,
        success: () => resolve(),
        fail: (res) => reject(res)
      });
    });
  },

  // Stop voice
  stopVoice(localId) {
    return new Promise((resolve, reject) => {
      if (!this.isInWeChat || !this.isReady) {
        reject(new Error('WeChat not available'));
        return;
      }

      wx.stopVoice({
        localId: localId,
        success: () => resolve(),
        fail: (res) => reject(res)
      });
    });
  },

  // Upload voice to server
  uploadVoice(localId) {
    return new Promise((resolve, reject) => {
      if (!this.isInWeChat || !this.isReady) {
        reject(new Error('WeChat not available'));
        return;
      }

      wx.uploadVoice({
        localId: localId,
        isShowProgressTips: 1,
        success: (res) => resolve(res.serverId),
        fail: (res) => reject(res)
      });
    });
  },

  // Download voice from server
  downloadVoice(serverId) {
    return new Promise((resolve, reject) => {
      if (!this.isInWeChat || !this.isReady) {
        reject(new Error('WeChat not available'));
        return;
      }

      wx.downloadVoice({
        serverId: serverId,
        isShowProgressTips: 1,
        success: (res) => resolve(res.localId),
        fail: (res) => reject(res)
      });
    });
  },

  // Set up record end listener
  onVoiceRecordEnd(callback) {
    if (!this.isInWeChat || !this.isReady) return;

    wx.onVoiceRecordEnd({
      complete: (res) => callback(res.localId)
    });
  },

  // Share to WeChat moments
  shareToTimeline(title, desc, link, imgUrl) {
    if (!this.isInWeChat || !this.isReady) return;

    wx.ready(() => {
      wx.updateAppMessageShareData({
        title: title,
        desc: desc,
        link: link,
        imgUrl: imgUrl
      });

      wx.updateTimelineShareData({
        title: title,
        link: link,
        imgUrl: imgUrl
      });
    });
  }
};

window.WeChat = WeChat;
