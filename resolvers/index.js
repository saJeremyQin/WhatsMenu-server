

const Query = require('./query');
const Mutation = require('./mutation');
const { DishType } = require('../models');

module.exports = {
    Query,
    Mutation,
    Dish: {       //<--- 这里是类型解析器
        dishType: (parent) => {
          return {
            title: parent.dishTypeId?.title,
            alias: parent.dishTypeId?.alias
          }
        }
    }
};