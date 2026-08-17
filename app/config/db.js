require('dotenv').config()
const mongoose = require('mongoose')
const logger = require('../utlis/logger');

const DbCon = async() => {
    try {
        await mongoose.connect(process.env.MONGODB_URL || 'mongodb+srv://subhamanna559_db_user:PPoyY8zTYTGzfOyI@cluster0.h8n6rbe.mongodb.net/SHOPKART-E-COMMERCE')
        logger.info('Database connected');
        
        
    } catch (error) {
        logger.error(error);
        
    }
}

module.exports = DbCon