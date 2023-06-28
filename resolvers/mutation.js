const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const gravatar = require('../util/gravatar');

const {
    AuthenticationError,
    ForbiddenError
} = require('apollo-server-express');

const { model, models } = require("mongoose");

// Maximum dishes number limit for different user levels
const MAX_LEVELO_DISHES = 2;
const MAX_LEVEL1_DISHES = 200;
const MAX_LEVEL2_DISHES = 1000;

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
    newDish: async (parent, args, {models, user}) => {
        if(!user)
            throw new AuthenticationError('You must be signed in to create a dish.');

        // get the fullUser
        const fUser = await models.User.findOne({_id:user.id});
        console.log('user is of', fUser);


        // check user status
        if(fUser.status === 'Pending')
            throw new Error('You must verify your email to create a dish.');
        
        const dishData = {
            name: args.name,
            description: args.description || '',
            type: args.type,
            price: args.price,
            image: args.image || ''
        };
        
        return createDish(models, fUser, dishData);
    },
    deleteDish: async (parent, {id}, {models}) => {
        try {
            await models.Dish.findOneAndRemove({_id:id});   
            return true;     
        } catch (error) {
            return false;     
        }
    },
    updateDish: async (parent, {id,name,type,price,description,image},{models}) => {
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