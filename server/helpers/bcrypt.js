const bcrypt = require('bcryptjs')

async function hashPassword(password) {
  return await bcrypt.hash(password, 10)
}

async function checkPassword(password, hash) {
  return await bcrypt.compare(password, hash)
}

function hashPasswordSync(password) {
  return bcrypt.hashSync(password, 10)
}

module.exports = {
  hashPassword,
  hashPasswordSync,
  checkPassword
}