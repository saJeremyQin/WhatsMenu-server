
// const {Dish, User} = require('../models');

// module.exports = {
  
//     hello: () => 'Hello world!',
//     dishes: () => Dish.find({}),
//     getDish: (_, { id }) => Dish.findById(id),
//     users: () => User.find(),
//     user: (_, { email }) => User.findOne({ email }),
//     me: (_, __, { user }) => User.findById(user.id),
  
// };

const {
    AuthenticationError,
    ForbiddenError
} = require('apollo-server-express');

const { model, models } = require("mongoose");

module.exports = {
    hello: () => 'Hello world!',
    dishes: async (parent, args, {models}) => {
        return await models.Dish.find();
    },
    // getDish by ID
    getDish: async (parent, args, {models}) => {
        return await models.Dish.findById(args.id);
    }, 
    users: async (parent, args, {models}) => {
        //find all users, Role-based access control (RBAC), admin?
        return await models.User.find({});
    },
    user: async (parent, {email}, {models, user}) => {
        // find a user given their email, can add logic to verify the ownership
        if(!user) {
            throw new AuthenticationError('You must be signed in to get userInfo.');
        }
        // get the fullUser
        const fUser = await models.User.findById(user.id);
        if (fUser.email !== email) {
            throw new Error('You are not authorized to access this user information.');
        }
        return await models.User.findOne({email});
    },
    me: async (parent, args, {models, user}) => {
        // find a user given the current user context
        return await models.User.findById(user.id);
    },
  
}

