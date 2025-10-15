const app = getApp();

Page({
  /**
   * 页面的初始数据
   */
  data: {
    tasklist: [],
    page: 1,
    limit: 10,
    total: 0,
    isloading: false
  },
  // 跳转到新增任务页面
  add() {
    wx.navigateTo({
      url: '/pages/note/note'
    });
  },

  // 获取任务列表（仅显示 check 过的帖子）
  list() {
    this.setData({
      isloading: true
    });

    // 展示 loading 效果
    wx.showLoading({
      title: '数据加载中',
    });

    var that = this;//
    const now = that.data;

    if (now.userInfo)
      wx.cloud.callFunction({
        name: 'query',
        data: {
          username: now.userInfo.username,
          page: now.page,
          limit: now.limit,
          check: "check",  // 只查询 check 过的帖子
          done: "not done",
        },
        
        success: res => {
        
          if (res.result.data[0]) {
            // 如果能查到数据
            let filteredData = res.result.data.filter(task => task.helper === now.userInfo.username);
            // 更新数据，显示 helper 为 该志愿者 的任务
            this.setData({
              tasklist: this.data.tasklist.concat(filteredData) // 追加数据
            });
        
            console.log('获取信息成功', res);
          }
          
          else {
            console.log('无已 check 任务', res);
          }
        },
        fail: error => {
          console.log('云函数调用失败', error);
        },
        complete: () => {
          wx.hideLoading();
          this.setData({
            isloading: false
          });
        }
      });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    if (this.data.userInfo) {
      this.setData({
        total: (this.data.userInfo.role == '盲人' ? app.globalData.userInfo.total : 8)
      });
      this.list();
      console.log("onLoad 列表更新成功", this.data.total);
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.setData({
      tasklist: [],
      page: 1,
      limit: 10,
      total: 0,
      isloading: false
    });

    console.log('全局变量', app.globalData.userInfo);
    this.setData({
      userInfo: app.globalData.userInfo,
    });

    if (this.data.userInfo) {
      this.setData({
        total: (this.data.userInfo.role == '盲人' ? app.globalData.userInfo.total : 8)
      });
      console.log("onShow 列表更新成功", this.data.total);
      this.list(); // 重新加载已 check 帖子
    }
  },
  
  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {},

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {},

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {},

  // 处理上拉加载更多
  Reachbottom() {
    console.log('触发了上拉触底事件');
    if (this.data.page * this.data.limit >= this.data.total) {
      return wx.showToast({
        title: '数据加载已完成',
        icon: 'none'
      });
    }
    if (this.data.isloading) return;
    
    this.setData({
      page: this.data.page + 1
    });

    if (this.data.userInfo) this.list();
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {},

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {}
});
