

const Query = require('./query');
const Mutation = require('./mutation');

module.exports = {
    Query,
    Mutation,
    Dish: {       //<--- 这里是类型解析器
        type: async (parent, args, { models }) => {
          // parent 是当前的 dish 对象
          return await models.DishType.findById(parent.type);
        }
    }
};