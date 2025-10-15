// pages/my/my.js
const app = getApp()
Page({
  data: {
    userInfo: null//用户信息
  },
  //跳转到注册界面
  register(){
    wx.navigateTo({
      url: `/pages/register/register`
    });
  },
  //跳转到登录界面
  login() {
    wx.navigateTo({
      url: `/pages/login/login`
    })
  },
  //退出登录
  logout() {
    //清空全局变量
    app.globalData.userInfo = null
    //清空局部变量
    this.setData({
      userInfo: null
    })
    wx.clearStorage({
      success: function () {
        console.log('localStorage 数据清除成功');
      },
      fail: function (err) {
        console.error('localStorage 数据清除失败', err);
      }
    });
  },
  //跳转帮扶记录
  goToHistory() {
    wx.navigateTo({
      url: '/pages/history/history'
    });
  },

 //监听页面显示
  onShow() {
    this.setData({
      userInfo:app.globalData.userInfo
    })
  }
})