// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV }) // 使用当前云环境

const db = cloud.database();

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    // 查询某一个openid下的所有日志信息
    return db.collection('tasks').where({
      username: event.username,
      done: event.done
    }).limit(event.page*event.limit).get();
  } catch (error) {
    console.log('error>>>查询日志接口出错',error);
  }
}