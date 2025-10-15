// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV }) // 使用当前云环境

const db = cloud.database();
const _ = db.command;
// 云函数入口函数
exports.main = async (event, context) => {
  
  try {
    // 查询某一个openid下的所有日志信息
    return db.collection('tasks').where({
      done: event.done, // 仅查询未完成的任务

    })
    .skip((event.page - 1) * event.limit) 
    .limit(event.limit)
    .get();
  } catch (error) {
    console.log('error>>>查询日志接口出错',error);
  }
}
