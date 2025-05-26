
const { GraphQLInt } = require('graphql');
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            index:{
                unique:true             // email is unique in database
            }
        },
        password: {
            type: String,
            required: true
        },
        avatar: {
            type: String,
        },
        // after register, default status is pending
        status:{
            type: String,
            enum:['Pending','Verified'],
            default:'Pending'
        },
        level:{
            type: Number,
            default:0
            // required: function () {
            //     return this.status === 'verified';
            // }
        },
        createdDishTypes:[{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'DishType'
        }],
        createdDishes:[{
            type: mongoose.Schema.Types.ObjectId,
            ref:'Dish'
        }],
        createdAppUsers:[{
            type: mongoose.Schema.Types.ObjectId,
            ref:'AppUser'
        }]
    },
    {
        // Assigns createdAt and updatedAt fields with a Date type
        timestamps: true
    }
);

// Define the 'User' model with the schema
const User = mongoose.model('User',userSchema);

module.exports = User;