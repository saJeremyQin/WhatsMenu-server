const express = require('express');
const { ApolloServer } = require('apollo-server-express');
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

// Apollo Server setup
const server = new ApolloServer({ 
    typeDefs, 
    resolvers,
    context: () => {
        // Add the db models to the context
        return {models};
    }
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


// // This is the main entry point of our application
// const express = require('express');
// const jwt = require('jsonwebtoken');
// const helmet = require('helmet');
// const cors = require('cors');

// // It is used to prevent performance issues and denial-of-service attacks
// // that can occur when clients send deeply nested or excessively large queries.
// const depthLimit = require('graphql-depth-limit');

// // import apollo server
// const { ApolloServer } = require('apollo-server-express');
// const { createComplexityLimitRule } = require('graphql-validation-complexity');

// require('dotenv').config();
// const db = require('./db');

// // import models,typedefs and resolvers
// const models = require('./models');
// const typeDefs = require('./schema');
// const resolvers = require('./resolvers');    //or ./resolvers/index

// // specify the port in .env or 4000
// const port = process.env.PORT || 4000;

// // Store the DB_HOST value as a variable
// const DB_HOST = process.env.DB_HOST;

// const app = express();
// // add the middleware at the top of the stack, enable web security
// app.use(helmet());
// //  allow resources to be requested from another domain. 
// app.use(cors());

// // Connect to the database
// db.connect(DB_HOST);

// // get the user info from a JWT
// const getUser = token => {
//     if(token) {
//         try {
//             // return the user information from the token
//             return jwt.verify(token, process.env.JWT_SECRET);  
//         } catch (error) {
//             // if there's a problem with the token, throw an error
//             throw new Error('Session invalid.')         
//         }
//     }
//     // console.log("token is nothing");
// };

// // apollo server setup
// const server = new ApolloServer({
//     typeDefs, 
//     resolvers,
//     validationRules:[depthLimit(5), createComplexityLimitRule(1000)],
//     context: ({ req })=> {
//         // get the user token from the headers
//         const token = req.headers.authorization;

//         // try to retrieve a user with the token
//         const user = getUser(token);

//         // for now, let's log the user to the console:
//         // console.log(user);

//         // add the db models and the user to the context
//         return { models, user } ;
//     }
// });

// // apply the middleware
// server.applyMiddleware({app, path:'/api'});

// app.listen({port},()=>
//     console.log(`GraphQL Server running at http://localhost:${port}${server.graphqlPath}`)
// );