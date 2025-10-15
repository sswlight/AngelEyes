// pages/login/login.js
const app = getApp()
Page({
  //初始化数据
  data: {
    avatarUrl: '/images/my/contact-filled.png',//头像
    username: '', // 用户名
    answer:'',//密码
    password: '', // 用户输入密码
    re:null//调取的数据库信息
  },
  //调取数据库信息
  login(){
    var that=this;
    const now=that.data;
    //根据用户名查询信息
    wx.cloud.callFunction({
      //调用“login”云函数
      name:'login',
      data:{
        //根据用户名查询云端数据
        username: now.username
      },
      success: res => {
        if(res.result.data[0]){
          //如果能查到
          this.setData({
            re:res.result.data[0],//将调取信息赋给re变量
            avatarUrl:res.result.data[0].avatarUrl,//调取头像并显示
            answer:res.result.data[0].password//调取正确密码
          })
          console.log('获取信息成功',res)
        }else{
          //如果查不到
          this.setData({
            re:null,//清空临时变量
            avatarUrl:'/images/my/contact-filled.png',//换回临时头像
            answer:''//清空正确密码
          })
        }
      },
      fail: error => {
        console.log('云函数调用失败',error)
      }
    })
  },
  // 输入用户名
  inputUsername: function(e) {
    this.setData({
    username: e.detail.value // 更新用户名
    });
    this.login();//根据用户名从云数据库调取信息
  },
  // 输入密码
  inputPassword: function(e) {
    this.setData({
      password: e.detail.value // 更新密码
    })
  },
  //点击登录后判断输入信息是否正确
  check(){
   var that=this;
   const now=that.data;
    if(!now.answer){
      //如果用户名不正确
      wx.showToast({
        title: '用户不存在', 
        icon: 'none' 
      });
    }else if(now.answer == now.password){
      //如果用户名与密码均正确
      app.globalData.userInfo = {//将调取数据赋给全局变量
        id:now.re._id,//唯一id
        role: now.re.role,//身份类别：盲人/志愿者
        avatarUrl: now.re.avatarUrl,//头像网址
        username: now.re.username,//用户名
        password: now.re.password,//密码
        phonenumber: now.re.phonenumber,//手机号码
        total:now.re.total,//请求总数
        openid: now.re.openid//openid
      }
      wx.showToast({
        title: '登录成功', // 提示信息
        icon: 'none' // 不显示图标
      });
      console.log("登录成功")
      //1000ms后跳转回“我的”页面
      setTimeout(function(){ 
        wx.switchTab({
          url: '/pages/my/my'
        })
      }, 1000);
    }
    else {
      //如果密码不正确
      wx.showToast({
        title: '密码错误',
        icon: 'none' 
      });
    }
 }
})