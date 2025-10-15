// 云函数入口文件
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV }) // 使用当前云环境
const db = cloud.database();
// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  try {
    // 将数据存入到数据库中, 这里需要注意一下是db.collection而不是collections。每次修改之后都要把函数重新上传到云
    return await db.collection('userinfo').add({
      data: {
        role: event.role,
        username: event.username,
        password: event.password,
        phonenumber: event.phonenumber,
        avatarUrl: event.avatarUrl,
        date: event.date,
        total: event.total,
        openid: wxContext.OPENID,
        appid: wxContext.APPID,
        unionid: wxContext.UNIONID,
      }
    });
  } catch (error) {
    console.log('error>>>存储到数据库', error);
  }
}