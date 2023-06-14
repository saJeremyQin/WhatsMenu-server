
const mongoose = require('mongoose');

// Define the dish's database schema
const dishTypeSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },
        alias: {
            type: String,

        }
    },
    {
        // Assigns createdAt and updatedAt fields with a Date type
        timestamps: true
    }
)

// Define the 'Note' model with the schema
const DishType = mongoose.model('DishType',dishTypeSchema);

// Export the module
module.exports = DishType;