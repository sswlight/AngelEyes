const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV }) 
const db = cloud.database()

exports.main = async (event, context) => {
  try {
    return await db.collection('userinfo').where({
      username: event.username
    })
    .update({
      data: {
        total:event.total
      },success:res =>{
        console.log("云端更新成功",event.total)
      },error:error =>{
        console.log("云端更新失败",event.total)
      }

    })
  } catch(e) {
    console.error(e)
  }
}