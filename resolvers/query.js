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
    // getUserStatus by Email
    getUserStatus: async (parent, { email }, { models }) => {
        try {
            email = email.trim().toLowerCase();

            const user = await models.User.findOne({ email });
            if (!user) {
                // throw new Error('User not found');
                return 'NotFound';
            } else {
                return user.status;
            }
                
        } catch (error) {
            // Handle errors
            throw new Error(`Failed to fetch user status:${error.message}`);
        }
    },
}