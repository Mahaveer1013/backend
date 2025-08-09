const dotenv = require('dotenv')
dotenv.config()

module.exports ={
    PORT: process.env.PORT || 3000,
    SECRET_KEY: process.env.SECRET_KEY || 'insecure-secret-key-123',
    MONGODB_URI: process.env.MONGODB_URI,
    NODE_ENV: process.env.NODE_ENV || 'prod'
}
