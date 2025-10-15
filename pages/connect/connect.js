// pages/connect/connect.ts
const app=getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    photo:'',
    text:'',
    date:'',
    user:'',
    id:'',
    helper:'',
    userInfo:null,
    done:0
  },
  preview(){
    wx.previewImage({
      current:this.data.photo,
      urls: [this.data.photo]
    })
  },
  done(){
    var that=this;
    const now=that.data;
    this.setData({
      done:1
    })
    wx.cloud.callFunction({
      name: 'update_tasks',
      data: {
          id: now.id,
          helper:now.helper,
          done:"done",
          check:"check"
      },
      success:res =>{
        if (res.result.stats.updated === 1) {
          console.log('用户 done 字段更新成功');
        } else {
          console.log('未找到匹配的用户或更新失败');
        }
      }
    })
    wx.cloud.callFunction({
      name: 'update_users',
      data: {
          username: now.userInfo.username,
          total:  app.globalData.userInfo.total-1,
      },
      success: res =>{
        console.log("数据更新成功",app.globalData.userInfo.total)
        if (res.result.stats.updated === 1) {
          console.log('用户 total 字段更新成功');
        } else {
          console.log('未找到匹配的用户或更新失败');
        }
        app.globalData.userInfo.total=app.globalData.userInfo.total-1;
      },
      error: error =>{
        console.log("数据更新失败",app.globalData.userInfo.total)
      }
    })
  },
  help(){
    var that=this;
    const now=that.data;
    wx.cloud.callFunction({
      name: 'update_tasks',
      data: {
          id: now.id,
          helper:now.userInfo.username,
          done:"not done",
          check:"check"
      },
      success:res =>{
        if (res.result.stats.updated === 1) {
          console.log('用户 helper 字段更新成功');
        } else {
          console.log('未找到匹配的用户或更新失败');
        }
        this.setData({
          helper:now.userInfo.username
        })
      }
    })
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (e){
    this.setData({
      photo:e.photo,
      text:e.text,
      date:e.date,
      username:e.username,
      phonenumber:e.phonenumber,
      id:e.id,
      helper:e.helper
    })
    console.log("帮助界面调取信息成功",this.data)
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.setData({
      userInfo: app.globalData.userInfo
    });
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})