const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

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
        try {
            // normalize email address
            email = email.trim().toLowerCase();

            // hash the password using bcrypt
            const hashedPwd = await bcrypt.hash(password,10);

            const user = await models.User.create({
                email: email,
                password:hashedPwd ,
            });

            // create and return the json web token
            return jwt.sign({id: user._id},process.env.JWT_SECRET);
        } catch (error) {
            
        }
    }
}