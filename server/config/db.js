// db.js
// This file is responsible for connecting our Express server to MongoDB using Mongoose.

const mongoose = require("mongoose");

// This function connects to MongoDB using the connection string stored in the .env file
const connectDB = async () => {
  try {
    // mongoose.connect() returns a promise, so we use await to wait for the connection
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // If connection is successful, print a confirmation message with the host name
    console.log(`MongoDB Connected Successfully: ${conn.connection.host}`);
  } catch (error) {
    // If connection fails, print the error and stop the server
    console.error(`MongoDB Connection Failed: ${error.message}`);
    process.exit(1); // Exit the process with failure code
  }
};

// Export the function so it can be used in app.js
module.exports = connectDB;
