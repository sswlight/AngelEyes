
const app=getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    tasklist:[],
    page:1,
    limit:10,
    total:0,
    isloading:false
  },
  add(){
    wx.navigateTo({
      url: '/pages/note/note'
    });
  },
  list(){
    this.setData({
      isloading: true
    })
    // 展示 loading 效果
    wx.showLoading({
      title: '数据加载中',
    })  
    var that=this;
    const now=that.data;
    //根据用户名查询信息
    if(now.userInfo)
    wx.cloud.callFunction({
      name:(now.userInfo.role=='盲人')?'querylist':'query',
      data:{
        username: now.userInfo.username,
        page:now.page,
        limit:now.limit,         
        check: "not check",
        done: "not done",
      },
      success: res => {
        //默认排序
       /* if(res.result.data[0]){
          //如果能查到
          this.setData({
            tasklist:res.result.data,
        total: res.result.total

          })
          console.log('获取信息成功',res)
          console.log(now.tasklist)
        }
        */
// 排除本人帮扶的帖子,并将 'not check' 排在前面
if (res.result.data[0]) {
  let filteredData = res.result.data.filter(task => task.helper !== now.userInfo.username);
  filteredData.sort((a, b) => {
    if (a.check === 'not check' && b.check !== 'not check') return -1; 
    if (a.check !== 'not check' && b.check === 'not check') return 1;  
    return 0; 
  });
  
  this.setData({
    tasklist: this.data.tasklist.concat(filteredData) 
  });

        console.log('获取信息成功', res);
      } 

        else{
          //如果查不到
          console.log('无信息',res)
        }
      },
      fail: error => {
        console.log('云函数调用失败',error)
      },
      complete: ()=>{
        // 隐藏 loading 效果
        wx.hideLoading();
        this.setData({
          isloading: false
        })
      }
    })
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    if(this.data.userInfo){
      this.setData({
        total: (this.data.userInfo.role=='盲人'?app.globalData.userInfo.total:10)
      })
      this.list();
      console.log("onload列表更新成功",this.data.total);
    }   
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
      tasklist:[],
      page:1,
      limit:10,
      total:0,
      isloading:false
    })
    console.log('全局变量',app.globalData.userInfo)
    this.setData({
      userInfo: app.globalData.userInfo,
    })
    if(this.data.userInfo){
      this.setData({
        total: (this.data.userInfo.role=='盲人'?app.globalData.userInfo.total:10)
      })
      console.log("onshow列表更新成功",this.data.total);
      this.list();
    } 
    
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
  Reachbottom: function(a) {
    console.log('触发了上拉触底事件')
    if(this.data.page * this.data.limit >= this.data.total){
      // 没有下一页数据
      return wx.showToast({
        title: '数据加载已完成',
        icon:'none'
      })
      return;
    }
    if(this.data.isloading) return;
    this.setData({
      page: this.data.page+1
    });
    if(this.data.userInfo)
    this.list();
  } ,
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