
// pages/register/register.js
const app = getApp()
Page({
  data: {
    flag: false, // 判断是否用户名已被使用
    avatarUrl: '/images/my/contact-filled.png', // 头像
    username: '', // 用户名
    password: '', // 密码
    phonenumber: '',//电话号码
    currentTime:'',//当前时间
    // 身份选择框
    curfId: 1,
    identity: [
      { name: "志愿者", id: 1 },
      { name: "盲人", id: 2 },
    ],
    curName: "志愿者",
    title: "身份"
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
  // 修改 updateImage 方法，使其返回一个 Promise
updateImage() {
  var that = this;
  const now = that.data;
  let cloudPath = "userPhoto/" + now.username + "_" + now.currentTime + ".jpg";
  return new Promise((resolve, reject) => {
      wx.cloud.uploadFile({
          cloudPath,
          filePath: now.avatarUrl
      }).then((res) => {
          console.log(res);
          let fileID = res.fileID;
          this.setData({
              avatarUrl: fileID
          });
          resolve(); // 上传成功，resolve 该 Promise
      }).catch((error) => {
          console.log('上传图片失败', error);
          reject(error); // 上传失败，reject 该 Promise
      });
  });
},

// 点击注册按钮后触发注册方法
register() {
  wx.showLoading({
    title: '注册中',
  })
  var that = this;
  const now = that.data;
  // 查询用户名是否重复
  wx.cloud.callFunction({
      // 调用“login”云函数
      name: 'login',
      data: {
          // 根据用户名查询云端数据
          username: now.username
      },
      success: res => {
          if (res.result.data[0]) {
              console.log(res.result.data[0]);
              wx.showToast({
                  title: '用户已存在',
                  icon: 'none'
              });
              // 用户名重复，设置 flag=true
              this.setData({
                  flag: true
              });
              console.log('获取信息成功', res);
          } else {
              this.setData({
                  flag: false
              });
              if (!now.flag) {
                  if (now.username && now.password) {
                      // 如果用户名和密码完备
                      this.formatCurrentTime();
                      this.updateImage() // 调用 updateImage 方法并处理 Promise
                         .then(() => {
                              const user = {
                                  role: now.curName,
                                  username: now.username,
                                  password: now.password,
                                  avatarUrl: this.data.avatarUrl, // 使用更新后的 avatarUrl
                                  date:now.currentTime
                              };
                              // 输出当前注册信息到控制台
                              console.log(user);
                              // 存储注册信息到云端
                              wx.cloud.callFunction({
                                  name: 'register',
                                  data: {
                                      role: now.curName,
                                      username: now.username,
                                      password: now.password,
                                      phonenumber: now.phonenumber,
                                      avatarUrl: this.data.avatarUrl, // 使用更新后的 avatarUrl
                                      total: 0,
                                      date: now.currentTime
                                  }
                              });
                              wx.showToast({
                                  title: '注册成功',
                                  icon: 'none'
                              });
                              console.log("注册成功");
                              // 延迟 1000ms 后跳回“我的界面”
                              setTimeout(function () {
                                  wx.switchTab({
                                      url: '/pages/my/my'
                                  });
                              }, 1000);
                          })
                         .catch((error) => {
                              console.log('上传图片失败，注册中断', error);
                              wx.showToast({
                                  title: '上传图片失败，请重试',
                                  icon: 'none'
                              });
                          });
                  } else if (now.username) {
                      // 若密码为空
                      wx.showToast({
                          title: '密码不能为空',
                          icon: 'none'
                      });
                  } else {
                      // 若用户名为空
                      wx.showToast({
                          title: '用户名不能为空',
                          icon: 'none'
                      });
                  }
              }
          }
      },
      fail: error => {
          console.log('云函数调用失败', error);
      }
  });
},
onload(){
  this.formatCurrentTime();
},
onshow(){
  this.formatCurrentTime();
},

  // 输入用户名
  inputUsername: function (e) {
    this.setData({
      username: e.detail.value // 更新用户名
    });
  },
  // 输入密码
  inputPassword: function (e) {
    this.setData({
      password: e.detail.value // 更新密码
    });
  },
  inputPhonenumber: function (e){
    this.setData({
      phonenumber:e.detail.value
    });
  },
  //获取头像
  onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    this.setData({
      avatarUrl,
    })
  },
  //获取身份
  listener(e) {
    let now = e.detail;
    console.log(now.select)
    this.setData({
      curName: now.select
    })
  }
})