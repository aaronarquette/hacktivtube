const UserModel = require("../models/UserModel")
const { verifyToken } = require("./jwt")

async function context({req, res}) {
  return {
    authentication: async () => {
      let authorization = req.headers?.authorization ?? ""
      
      if (!authorization) throw new Error('Invalid token');
      
      const [bearer, token] = authorization.split(' ');

      if (bearer !== "Bearer" || !token) throw new Error('Invalid token');

      try {
        const payload = verifyToken(token);
        let user = await UserModel.getUserById(payload._id)
        return user
      } catch (e) {
        console.log(e)
        throw new Error('Invalid token')
      }
    },
    //TODO: Add authorization middleware if needed
    // authorization: () => {}
  }
}

module.exports = context