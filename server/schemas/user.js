const database = require("../config/mongodb")
const { hashPassword, checkPassword } = require("../helpers/bcrypt")
const { signPayload } = require("../helpers/jwt")
const UserModel = require("../models/UserModel")

const userTypeDefs = `#graphql
  
  type User {
    name: String
    username: String
    email: String
    password: string
  }

  type Mutation {
    register(name: String, username: String, email: String, password: String): User
    login(email: String, password: String): User
  }
`

const userResolver = {
  Mutation: {
    register: async (_, {name, username, email, password}) => {
      if (!name || !username || !email || !password) throw new Error('All fields are required')
      if (password.length < 5) throw new Error('Minimum password length is 5 characters')
      
      let existingEmail = await UserModel.findEmail(email);
      if (existingEmail) throw new Error('Email already exists')

      let existingUsername = await UserModel.findUsername(username);
      if (existingUsername) throw new Error('Username already taken')

      const onlyOneAt = (email.split('@').length !== 2)

      const minimumOnePeriod = email.split('@')[1].includes('.')

      const noSuccedingPeriods = email.split('@')[1].split('.').reduce((prev, curr) => !prev ? false : curr)
      
      if (!onlyOneAt || !noSuccedingPeriods || !minimumOnePeriod) throw new Error('Incorrect email format')

      let hash = await hashPassword(password);

      let user = await UserModel.create({name, username, email, password: hash})

      return user;
    },

    login: (_, {email, password}) => {
      
      let user = await UserModel.findEmail(email);
      if (!user) throw new Error('Email not found')
      
      if (!(await checkPassword(password, user.password))) throw new Error('Wrong password')
      
      let token = signPayload({
        id = user._id,
        username: user.username,
      })
      
      return token
    }
  }
}

module.exports = {
  userTypeDefs,
  userResolver
}