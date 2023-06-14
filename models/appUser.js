
const { GraphQLInt } = require('graphql');
const mongoose = require('mongoose');

const appUserSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true
        },
        password: {
            type: String,
            required: true
        },
        //maintain data integrity and avoid redundancy, not saving User who created current appUser
    },
    {
        // Assigns createdAt and updatedAt fields with a Date type
        timestamps: true
    }
);

// Define the 'User' model with the schema
const AppUser = mongoose.model('AppUser',appUserSchema);

module.exports = AppUser;