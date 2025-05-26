const { gql } = require('apollo-server-express');

// Construct a schema, using GraphQL's schema language
const typeDefs = gql`
  type DishType {
    id: ID,
    title: String,       
    alias: String
  }
  type Dish {
    id: ID,
    name: String,
    description:  String,
    type: String,
    price: Int,
    image: String
  }
  type DishFeed {
    dishes:[Dish]!,
    cursor: String!
    hasNextPage: Boolean!
  }
  type User {
    id:ID!,
    email: String!,
    password: String!,
    avatar: String,
    status: String!,
    level: Int,
    createdDishTypes:[DishType],
    createdDishes:[Dish],
    createdAppUsers:[AppUser]
  }
  type AppUser {
    username: String!,
    password: String!,
  }
  type Query {
    hello: String
    dishTypes:[DishType]!
    dishes: [Dish]!
    getDish(id:ID): Dish!
    dishFeed(cursor:String): DishFeed         
    users: [User]!
    user(email:String!):User!
    me:User!
  }
  type Mutation {
    newDishType(title:String!, alias: String):DishType!
    updateDishType(id:ID!, title:String, alias:String): DishType!
    deleteDishType(id:ID!):Boolean!

    newDish(name:String!,type:String!,price:Int!,description:String,image:String): Dish!
    updateDish(id:ID!,name:String!,type:String!,price:Int!,description:String,image:String):Dish!
    deleteDish(id:ID!):Boolean!

    signUp(email:String!, password:String!):String!
    signIn(email:String!, password:String!):String!
    
    updateUser(id:ID!, email:String!, password:String,status:String,level:Int):User!
    deleteUser(id: ID!): Boolean!
  }
`;


module.exports = typeDefs;