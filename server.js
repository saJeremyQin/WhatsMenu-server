const express = require('express');
const { ApolloServer } = require('apollo-server-express');
const jwt = require('jsonwebtoken');
const User = require('./models/user');
require('dotenv').config();

//Local module imports
const db = require("./db");
const models = require('./models');
const typeDefs = require('./schema');
const resolvers = require('./resolvers/index');

// Run the server on a port specified in our .env file or port 4000
const port = process.env.PORT || 5005;
// Store the DB_HOST value as a variable
const DB_HOST = process.env.DB_HOST;

const app = express();
db.connect(DB_HOST);

// get the user info from a JWT
const getUser = token => {
    //from Header, 'Authorization'
    if(token) {
        try {
            //return the user info from the token
            return jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            throw new Error('Session invalid');      
        }
    }

};

// Apollo Server setup
const server = new ApolloServer({ 
    typeDefs, 
    resolvers,
    context: ({req}) => {
        // from the headers
        const token = req.headers.authorization;
        // console.log('token is',token);
        // retrieve a user with the token
        const user = getUser(token);
        // console.log('user is,',user);
        //for exmaple, "user is, { email: 'abc@123.com', iat: 1687910963 }"
        
        // Add the db models, user to the context 
        return {
            models,
            user
        };
    },
    // introspection: true,
});

// start is called first, then applyMiddleware is called inside the callback function
server.start().then(() => {
    // Apply the Apollo GraphQL middleware and set the path to /api
    server.applyMiddleware({app, path:'/api'});
    // server.applyMiddleware({app});
    app.listen({ port }, () =>
        console.log(
        `GraphQL Server running at http://localhost:${port}${server.graphqlPath}`
        )
    );
}).catch( error => {
    console.error();
});

// For check whether the service has been deployed correctly, run
// curl \
// -X POST \
// -H "Content-Type: application/json" \
// --data '{ "query": "{ dishes { id } }" }' \
// https://whats-menu-server.vercel.app/api 