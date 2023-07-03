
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

const { models, model } = require("mongoose");


module.exports = {
    hello: () => 'Hello world!',
    dishTypes: async (parent, args, {models}) => {
        return await models.DishType.find();
    },
    dishes: async (parent, args, {models}) => {
        try {
            // replace the type field, which is an ObjectId, with the referenced DishType document.
            const dishes = await models.Dish.find().populate('type');
            // console.log('dishes are ', dishes);
            return dishes.map((dish) =>({
                id: dish.id,
                name: dish.name,
                type: dish.typeName,
                description: dish.description,
                image: dish.image,
                price: dish.price
            })); 
        } catch (error) {
            throw new Error(`Failed to fetch dishes: ${error.message}`);
        } 
    },
    // getDish by ID
    getDish: async (parent, args, {models}) => {
        return await models.Dish.findById(args.id);
    }, 
    // current logic exclude the cursor._id record, $lt, if $lte
    dishFeed: async (parent, {cursor}, {models}) => {
        const limit = 5;
        // set default value of hasNextPage false
        let hasNextPage = false;
        // default query will be empty
        let cursorQuery = {};

        // if there is a cursor,our query will look for dishes with an ObjectId less than that of the cursor
        if(cursor) {
            cursorQuery={_id:{$lte: cursor}};
        }
        // find the limit + 1 of notes in our db, sorted newest to oldest
        let dishes = await models.Dish.find(cursorQuery).sort({_id:-1}).limit(limit+1);

        // should return the next record
        const newCursor = dishes[dishes.length - 1]._id;

        // if the number of dishes we find exceeds our limit,set hasNextPage to true and trim the dishes to the limit
        if(dishes.length > limit) {
            hasNextPage = true;
            dishes = dishes.slice(0,-1);                // slice, instead of splice = dishes.splice(0,-1);
        }
        return {
            dishes,
            cursor: newCursor,
            hasNextPage
        }
        // query($cursor: String) {
        //     dishFeed (cursor: $cursor) {
        //       dishes {
        //         id,
        //         name
        //       },
        //       cursor,
        //       hasNextPage
        //     }
        // }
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

