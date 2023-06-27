const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const gravatar = require('../util/gravatar');

const {
    AuthenticationError,
    ForbiddenError
} = require('apollo-server-express');

const { model, models } = require("mongoose");


module.exports = {
    newDish: async (parent, args, {models}) => {
        return await models.Dish.create({
            name: args.name,
            description: args.description || '',
            type: args.type,
            price: args.price,
            image: args.image || ''
        });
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
            const token = jwt.sign({email:user.email},process.env.JWT_SECRET);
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
        console.log(user._id);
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
        const token = jwt.sign({email: user.email}, process.env.JWT_SECRET);
        console.log('token is', token);
        return token;
    }
}