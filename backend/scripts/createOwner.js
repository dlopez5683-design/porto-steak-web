require('dotenv').config();

const mongoose = require('mongoose');

const connectDB = require('../src/config/database');
const User = require('../src/models/User');

const createOwner = async () => {
    try {
        await connectDB();

        const existingOwner = await User.findOne({
            role: 'OWNER'
        });

        if (existingOwner) {
            console.log(
                `Ya existe un OWNER: ${existingOwner.email}`
            );

            await mongoose.connection.close();
            process.exit(0);
        }

        const owner = await User.create({
            name: process.env.OWNER_NAME,
            email: process.env.OWNER_EMAIL,
            password: process.env.OWNER_PASSWORD,
            role: 'OWNER',
            active: true
        });

        console.log('OWNER creado correctamente');
        console.log(`Nombre: ${owner.name}`);
        console.log(`Correo: ${owner.email}`);
        console.log(`Rol: ${owner.role}`);

        await mongoose.connection.close();

        process.exit(0);
    } catch (error) {
        console.error(
            'Error creando OWNER:',
            error.message
        );

        await mongoose.connection.close();

        process.exit(1);
    }
};

createOwner();