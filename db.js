
// Require the mongoose library
const mongoose = require('mongoose');

module.exports = {

    connect: DB_HOST => {
        // useNewUrlParser is only used in an earlier version of Mongoose and has been replaced
        // with a new option called useUnifiedTopology
        // mongoose.set('useNewUrlParser', true);

        // // Use findOneAndUpdate() in place of findAndModify()
        // mongoose.set('useFindAndModify', false);

        // // Use createIndex() in place of ensureIndex()
        // mongoose.set('useCreateIndex', true);

        // // Use the new server discovery and monitoring engine
        // mongoose.set('useUnifiedTopology', true);

        // mongoose.connect(DB_HOST);
        mongoose.connect(DB_HOST, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
          

        // Log an error if we fail to connect
        mongoose.connection.on('error', err => {
            console.error(err);
            console.log('MongoDB connection error. Please make sure MongoDB is running.');
            process.exit();
        });
    },
    close: () => {
        mongoose.connection.close();
    }
};