const express = require('express');
const jwt = require('jsonwebtoken');
// first require the package at the top of the file
const helmet = require('helmet');
const cors = require('cors');
const depthLimit = require('graphql-depth-limit');

// import apollo server
const { ApolloServer } = require('apollo-server-express');
const { createComplexityLimitRule } = require('graphql-validation-complexity');


require('dotenv').config();
//Local module imports
const db = require("./db");

const models = require('./models');
const User = require('./models/user');
const typeDefs = require('./schema');
const resolvers = require('./resolvers/index');

// Run the server on a port specified in our .env file or port 4000
const port = process.env.PORT || 5005;
// Store the DB_HOST value as a variable
const DB_HOST = process.env.DB_HOST;

const app = express();
// add the middleware at the top of the stack, enable web security
// app.use(helmet());
// app.use(
//     helmet.contentSecurityPolicy({
//       directives: {
//         ...helmet.contentSecurityPolicy.getDefaultDirectives(),
//         // Add the necessary directives for the GraphQL Playground scripts
//         'script-src': ["'self'", "'unsafe-inline'", "'unsafe-eval'", 'localhost', 'unpkg.com'],
//       },
//     })
// );
  
// allow resources to be requested from another domain. 
// app.use(cors());
// app.use(cors({
//     // Add the necessary configuration options for CORS
//     // For example:
//     origin: 'http://localhost:5005/api', // Set the appropriate origin URL
//     credentials: true, // Allow credentials (cookies, authorization headers, etc.)
// }));
  


db.connect(DB_HOST);

// get the user info from a JWT
const getUser = (token) => {
    //from Header, 'Authorization'
    if(token) {
        try {
            //return the user info from the token
            return jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            throw new Error('Session invalid');      
        }
    }
    return null;
};

// Apollo Server setup
const server = new ApolloServer({ 
    typeDefs, 
    resolvers,
    validationRules:[depthLimit(4),createComplexityLimitRule(1000)],
    context: ({req}) => {
        // from the headers
        const token = req.headers.authorization;
  
        // retrieve a user with the token
        const user = getUser(token);
 
        // Add the db models, user to the context 
        return {
            models,
            user
        };
    },
    introspection: true,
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