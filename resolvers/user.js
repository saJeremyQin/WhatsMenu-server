const { models } = require("mongoose");


module.exports = {
    // Resolve the list of createdDishes for a user when requested
    createdDishes: async (user, args, {models}) => {
        return await models.Dish.find({_id:{$in: user.createdDishes }});
    }
};


// example for nested query
//  query {
//     user(email:"abc@123.com") {
//       email
//       id,
//       status,
//       level,
//       createdDishes {
//           name,
//           price
//       }
//     } 
// }