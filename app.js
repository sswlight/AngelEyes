// app.js
App({
  onLaunch() {
    wx.cloud.init({
      //云开发环境id
      env: 'angelaeyes-4g6c6l2o9c6ee62f'  
    })
  },
  //全局数据
  globalData: {
    //用户openid
    user_openid: '',
    //用户信息
    userInfo: null
  },
  onLoad: function (options) {
    this.setData({
      userInfo: app.globalData.userInfo
    })
  }
})




