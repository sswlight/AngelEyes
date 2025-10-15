const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV }) 
const db = cloud.database()

exports.main = async (event, context) => {
  try {
    return await db.collection('tasks').where({
      _id: event.id
    })
    .update({
      data: {
        helper:event.helper,
        check:event.check,
        done:event.done
      },
    })



  } catch(e) {
    console.error(e)
  }
}