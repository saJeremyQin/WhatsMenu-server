

const Query = require('./query');
const Mutation = require('./mutation');
const { DishType } = require('../models');

module.exports = {
    Query,
    Mutation,
    Dish: {       //<--- 这里是类型解析器
        dishType: (parent) => {
          return {
            name: parent.dishTypeId?.name,
            alias: parent.dishTypeId?.alias
          }
        }
    }
};