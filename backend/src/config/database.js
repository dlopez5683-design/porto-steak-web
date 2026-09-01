const mongoose = require('mongoose');
const dns = require('dns');

dns.setServers([
    '8.8.8.8',
    '8.8.4.4'
]);

const connectDB = async () => {
    try {
        const connection = await mongoose.connect(
            process.env.MONGODB_URI
        );

        console.log(
            `MongoDB conectado correctamente: ${connection.connection.host}`
        );
    } catch (error) {
        console.error(
            'Error al conectar con MongoDB:',
            error.message
        );

        process.exit(1);
    }
};

module.exports = connectDB;