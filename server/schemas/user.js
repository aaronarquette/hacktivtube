const database = require("../config/mongodb")
const { hashPassword, checkPassword } = require("../helpers/bcrypt")
const { signPayload, verifyToken } = require("../helpers/jwt")
const UserModel = require("../models/UserModel")

const userTypeDefs = `#graphql
  
  type User {
    _id: ID
    name: String
    username: String
    email: String
    follower: [Follow]
    following: [Follow]
  }

  # Buat return object harus bikin type baru
  type LoginResponse {
    _id: ID
    access_token: String
  }

  type ValidateToken {
    isValid: Boolean
  }

  type Query {
    searchUser(name: String): [User]
    userById(userId: String): User
    validateToken(token: String): ValidateToken
  }

  type Mutation {
    register(name: String, username: String, email: String, password: String): User
    login(email: String, password: String): LoginResponse
  }
`

const userResolver = {
  Query: {
    searchUser: async (_, {name}, contextValue) => {
      let user = await contextValue.authentication();

      if (!name) throw new Error('Search name cannot be empty');

      let users = await UserModel.searchUser(name);
      if (!users?.length) throw new Error('User not found');

      return users
    },
    userById: async (_, {userId}, contextValue) => {
      let user = await contextValue.authentication();

      if (!userId) throw new Error('User ID cannot be empty');

      let profile;
      try {
        profile = await UserModel.getUserById(userId)
      } catch (e) {
        console.log(e)
        throw new Error('User ID not found');
      }
      return profile;
    },

    validateToken: async (_, {token}) => {
      try {
        let response = await verifyToken(token);
        console.log({isValid: true})
        return {isValid: true}
      } catch (e) {
        return {isValid: false}
      }
    }
  },

  Mutation: {
    register: async (_, {name, username, email, password}) => {
      if (!name || !username || !email || !password) throw new Error('All fields are required')
      if (password.length < 5) throw new Error('Minimum password length is 5 characters')
      
      let existingEmail = await UserModel.getUserByEmail(email);
      if (existingEmail) throw new Error('Email already exists')

      let existingUsername = await UserModel.findByUsername(username);
      if (existingUsername) throw new Error('Username already taken')

      // TODO: Check email format using regex for shorter syntax
      const onlyOneAt = (email?.split('@')?.length === 2)

      const minimumOnePeriod = email?.split('@')[1]?.includes('.')

      const noSuccedingPeriods = Boolean(email?.split('@')[1]?.split('.')?.reduce((prev, curr) => !prev ? false : curr))

      console.log(onlyOneAt, minimumOnePeriod, noSuccedingPeriods)
      
      if (!onlyOneAt || !noSuccedingPeriods || !minimumOnePeriod) throw new Error('Incorrect email format')

      let hash = await hashPassword(password);

      // Return dari insertOne MongoDB: insertedId
      let id = await UserModel.create({name, username, email, password: hash})

      return {_id: id, name, username, email};
    },

    login: async (_, {email, password}) => {
      
      if (!email || !password) throw new Error('Email and password cannot be empty')

      let user = await UserModel.getUserByEmail(email);
      if (!user) throw new Error('Email not found')
      
      if (!(await checkPassword(password, user.password))) throw new Error('Wrong password')
      
      let access_token = signPayload({
        _id: user._id,
        username: user.username,
      })
      
      return {access_token, _id: user._id}
    }
  }
}

module.exports = {
  userTypeDefs,
  userResolver
}