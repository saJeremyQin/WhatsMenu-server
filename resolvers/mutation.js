const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const gravatar = require('../util/gravatar');

const {
    AuthenticationError,
    ForbiddenError
} = require('apollo-server-express');

const { model, models } = require("mongoose");

// Maximum dishTypes number limit for different user levels
const MAX_LEVEL0_DISHTYPES = 2;
const MAX_LEVEL1_DISHTYPES = 10;
const MAX_LEVEL2_DISHTYPES = 30;

// Maximum dishes number limit for different user levels
const MAX_LEVELO_DISHES = 10;
const MAX_LEVEL1_DISHES = 200;
const MAX_LEVEL2_DISHES = 1000;

// create new dishType
const createDishType = async (models, user, dishTypeData) => {
    const levelMaxDishTypes = user.level === 0 ? MAX_LEVEL0_DISHTYPES :
        user.level === 1 ? MAX_LEVEL1_DISHTYPES :
        MAX_LEVEL2_DISHTYPES;

    if (user.createdDishTypes.length >= levelMaxDishTypes) {
        throw new Error('Exceed maximum allowed dishType numbers');
    }

    const newDishType = await models.DishType.create(dishTypeData);
    console.log('newDishType is', newDishType);
    if(!newDishType) {
        throw new Error('Create new dishType failed.');
    }
    user.createdDishTypes.push(newDishType._id);
    await user.save();
    return newDishType;
}

const createDish = async (models, user, dishData) => {
    const levelMaxDishes = user.level === 0 ? MAX_LEVELO_DISHES :
        user.level === 1 ? MAX_LEVEL1_DISHES :
        MAX_LEVEL2_DISHES;
                          
    if (user.createdDishes.length >= levelMaxDishes) {
      throw new Error('Exceed maximum allowed dish numbers');
    }
  
    const newDish = await models.Dish.create(dishData);
  
    if (!newDish) {
      throw new Error('Create new dish failed.');
    }
  
    user.createdDishes.push(newDish._id);
    await user.save();
  
    return newDish;
  };


module.exports = {
    newDishType: async (parent, args, {models, user}) => {
        if(!user) {
            throw new AuthenticationError('You must be signed in to create a dishType.');
        }
        // get the fullUser
        const fUser = await models.User.findById(user.id);

        // check user status
        if(fUser.status === 'Pending') {
            throw new Error('You must verify your email to create a dishType');
        }

        const dishTypeData = {
            title: args.title,
            alias: args.alias || ''
        };
        return createDishType(models, fUser, dishTypeData);
    },
    deleteDishType: async (parent, {id}, {models, user}) => {
        // to be completed.
        // 1. only when the dishes under this dishType have been deleted all, can we delete this type.
        // 2. if there are still dishes left under this dishType, notify user.
    },
    updateDishType: async (parent, {id}, {models, user}) => {
        // to be completed.
        // 1. update the name of the dishType
        if(!user) {
            throw new AuthenticationError('You must be signed in to update a dishType.');
        }
        // get the fullUser
        const fUser = await models.User.findById(user.id);

        // check user status
        if(fUser.status === 'Pending') {
            throw new Error('You must verify your email to update a dishType');
        }
        // check whether this dishType is created by current user
        if(!fUser.createdDishTypes.includes(id)) {
            throw new ForbiddenError("You don't have permissions to update the dishType");
        }
        // Update the dish in the db and return the updated dish
        return await models.DishType.findOneAndUpdate(
            {
                _id:id,
            },
            {
                $set:{
                    title,
                    alias
                }
            },
            {
                new:true
            }
        );
    },
    newDish: async (parent, args, {models, user}) => {
        if(!user)
            throw new AuthenticationError('You must be signed in to create a dish.');

        // get the fullUser
        // const fUser = await models.User.findOne({_id:user.id});
        const fUser = await models.User.findById(user.id);

        // check user status
        if(fUser.status === 'Pending')
            throw new Error('You must verify your email to create a dish.');
        
        const dishData = {
            name: args.name,
            description: args.description || '',
            type: args.type,            // Provide the DishType ID here
            price: args.price,
            image: args.image || ''
        };
        
        const newDish = createDish(models, fUser, dishData);
        return newDish;
        // return with dishType of _id
        // const dishType = await models.DishType.findById(newDish.type);
        // console.log('dishType is', dishType);
        // return {
        //     ...newDish._doc,
        //     type: dishType.name
        // };
    },
    deleteDish: async (parent, {id}, {models, user}) => {
        if(!user) {
            throw new AuthenticationError('You must be signed in to delete a dish.');
        }
          
        const dish = await models.Dish.findById(id);
        if(!dish) {
            throw new Error("The dish doesn't exist");
        }
           
        const fUser = await models.User.findById(user.id);
        if(!fUser.createdDishes.includes(id)){
            throw new ForbiddenError("You don't have permissions to delete the dish");
        }
      
        try {
            // if everything checkout, remove the dish
            await dish.remove();  
            return true;     
        } catch (error) {
            return false;     
        }
    },
    updateDish: async (parent, {id,name,type,price,description,image},{models,user}) => {
        // if not a user, throw an Authentication Error
        if (!user) {
            throw new AuthenticationError('You must be signed in to update a note');
        }
        // find the dish
        const dish = await models.Dish.findById(id);
        if(!dish) {
            throw new Error("The dish doesn't exist");
        }

        const fUser = models.User.findById(id);
        if(!fUser.createdDishes.includes(id)){
            throw new ForbiddenError("You don't have permissions to update the dish");
        }
        // Update the dish in the db and return the updated dish
        return await models.Dish.findOneAndUpdate(
            {
                _id:id,
            },
            {
                $set:{
                    name,
                    type,
                    price,
                    description,
                    image
                }
            },
            {
                new:true
            }
        );
    },
    signUp: async (parent, {email,password}, {models}) => {
        // normalize email address
        email = email.trim().toLowerCase();
        try {
            // look for a user
            let user = await models.User.findOne({email});
      
            // if user is found, throw an error
            if(user) {
                throw new Error('Email has existed.');
            }

            // hash the password using bcrypt
            const hashedPwd = await bcrypt.hash(password,10);

            // create the gravatar url
            const avatar = gravatar(email);

            user = await models.User.create({
                email,
                avatar,
                password:hashedPwd,
            });

            // create and return the json web token
            // console.log('id is', user._id);
            const token = jwt.sign({id:user._id},process.env.JWT_SECRET);
            return token;
        } catch (error) {
            throw new Error(`Error creating account:${error.message}`);
        }
    },
    signIn: async (parent, {email,password}, {models}) => {
        // normalize email address
        email = email.trim().toLowerCase();
        // look for a user
        let user = await models.User.findOne({email});
        // console.log(user._id);
        // if no user is found, throw an authentication error
        if(!user) {
            throw new AuthenticationError('Error Signing in.');
        }
        // if the password doesn't match, throw an authentication error
        const valid = await bcrypt.compare(password, user.password);
        if(!valid) {
            throw new AuthenticationError('Error Signing in.');
        }

        // create and return the json web token -- header, payload, signature
        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET);
        // console.log('token is', token);
        return token;
    }
}