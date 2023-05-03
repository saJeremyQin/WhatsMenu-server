

module.exports = {
    newDish: async (parent, args, {models}) => {
        return await models.Dish.create({
            name: args.name,
            description: args.description || '',
            type: args.type,
            price: args.price,
            image: args.image || ''
        });
    }
}