

module.exports = {
    dishes: async (parent, args, {models}) => {
        return await models.Dish.find();
    },
    dish: async (parent, args, {models}) => {
        return await models.Dish.findById(args.id);
    } 
}