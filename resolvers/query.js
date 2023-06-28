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
        //find all users, Role-based access control (RBAC)
        return await models.User.find({});
    },
    user: async (parent, {email}, {models}) => {
        // find a user given their email, can add logic to verify the ownership
        return await models.User.findOne({email});
    },
    me: async (parent, args, {models, user}) => {
        // find a user given the current user context
        return await models.User.findById(user.id);
    },
  
}