import { Sequelize } from 'sequelize';

// SQL logging only on request (DB_LOGGING=true); logging every query slows the server down
const sequelize = new Sequelize(process.env.PG_URI, {
    dialect: 'postgres',
    logging: process.env.DB_LOGGING === 'true' ? console.log : false,
});

export default sequelize;
