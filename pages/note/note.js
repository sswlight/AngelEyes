
// pages/note/note.js
const app=getApp();
// 引入插件
const plugin = requirePlugin('WechatSI');
// 获取全局唯一语音识别管理器
const manager = plugin.getRecordRecognitionManager();
Page({
  
  data: {
  	// 录音状态0未在录音1正在录音2语音识别中3语音识别结束
    recordState: 0, 
    content: '', // 内容
    currentTime:'',//时间
    addphoto:'',
    userInfo:''
  },
  formatCurrentTime: function () {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');  // 月份从0开始，所以要加1，并补零
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    const second = String(date.getSeconds()).padStart(2, '0');
    const formattedTime = `${year}-${month}-${day} ${hour}:${minute}:${second}`;
    this.setData({
      currentTime: formattedTime
    });
  },
  onLoad() {
    this.initSI();
    
  },

  // 插件初始化
  initSI() {
    const that = this;
    // 有新的识别内容返回，则会调用此事件
    manager.onRecognize = function (res) {
      console.log(res);
    };
    // 正常开始录音识别时会调用此事件
    manager.onStart = function (res) {
      console.log('成功开始录音识别', res);
      // 开始录音时-抖动一下手机
      wx.vibrateShort({ type: 'medium' });
    };
    // 识别错误事件
    manager.onError = function (res) {
      console.error('error msg', res);
      const tips = {
        '-30003': '说话时间间隔太短，无法识别语音',
        '-30004': '没有听清，请再说一次~',
        // '-30011': '上个录音正在识别中，请稍后尝试',
      };
      const retcode = res?.retcode.toString();
      retcode &&
        wx.showToast({
          title: tips[`${retcode}`],
          icon: 'none',
          duration: 2000,
        });
    };
    //识别结束事件
    manager.onStop = function (res) {
      console.log('..............结束录音', res);
      console.log('录音临时文件地址 -->', res.tempFilePath);
      console.log('录音总时长 -->', res.duration, 'ms');
      console.log('文件大小 --> ', res.fileSize, 'B');
      console.log('语音内容 --> ', res.result);
      if (res.result === '') {
        wx.showModal({
          title: '提示',
          content: '没有听清，请再说一次~',
          showCancel: false,
        });
        return;
      }
      var text = that.data.content + res.result;
      that.setData({
        content: text,
      });
    };
  },
  // 手指触摸动作-开始录制语音
  touchStart() {
    this.setData({
      recordState: 1,
    });
    // 语音识别开始
    manager.start({
      duration: 30000,
      lang: 'zh_CN',
    });
  },
  // 手指触摸动作-结束录制
  touchEnd() {
    this.setData({
      recordState: 3,
    });
    // 语音识别结束
    manager.stop();
  },
  updateImage() {
    var that = this;
    const now = that.data;
    let cloudPath = "tasks/" + now.userInfo.username +'_' + now.currentTime + ".jpg";
    return new Promise((resolve, reject) => {
      if(now.addphoto){
        wx.cloud.uploadFile({
            cloudPath,
           filePath: now.addphoto
        }).then((res) => {
            console.log(res);
            let fileID = res.fileID;
           this.setData({
              addphoto: fileID
            });
          resolve(); // 上传成功，resolve 该 Promise
        }).catch((error) => {
            console.log('上传图片失败', error);
            reject(error); // 上传失败，reject 该 Promise
        });
      }else{
        console.log("没有图片")
        resolve();
      }  
    });
  },
  sendRecord(){
    wx.showLoading({
      title: '上传中',
    })
    var that = this;
    const now = that.data;
    this.formatCurrentTime();
    this.updateImage() // 调用 updateImage 方法并处理 Promise
      .then(() => {
        // 存储注册信息到云端
        wx.cloud.callFunction({
          name: 'upload',
           data: {
            username:now.userInfo.username,
            user: now.userInfo,
            text:now.content,
            photo: now.addphoto, // 使用更新后的 addphoto
            date: now.currentTime,
            helper: '',
            done: "not done",
            check: "not check"
           }
        })
       wx.cloud.callFunction({
        name: 'update_users',
        data: {
            username: now.userInfo.username,
            total:  app.globalData.userInfo.total+1,
        },
        success: res =>{
          console.log("数据更新成功",app.globalData.userInfo.total)
          if (res.result.stats.updated === 1) {
            console.log('用户 total 字段更新成功');
          } else {
            console.log('未找到匹配的用户或更新失败');
          }
          app.globalData.userInfo.total=app.globalData.userInfo.total+1;
          console.log("total",app.globalData.userInfo.total);
          this.setData({
            addphoto:'',
            content:''
          })
          wx.showToast({
            title: '上传成功',
            icon: 'none'
          });
          console.log("上传任务成功");
          wx.switchTab({
            url: '/pages/list/list'
          });
        },
        error: error =>{
          console.log("数据更新失败",error)
        }
      })
      
      })
  },
  updateContent:function(e){
    this.setData({
      content:e.detail.value
    })
  },
  deleteRecord(){
    this.setData({
      content:''
    })
  },
  addPhoto(){
    wx.chooseMedia({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success : (res)=>{
        console.log(res);
        const tempFilePaths = res.tempFiles[0].tempFilePath;
        this.setData({
          addphoto: tempFilePaths
        });
      }
    });
  },
  closePhoto(){
    this.setData({
      addphoto:''
    })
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