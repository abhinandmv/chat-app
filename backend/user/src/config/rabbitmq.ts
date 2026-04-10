import amqp, { type Channel } from 'amqplib';
import dotenv from 'dotenv';

dotenv.config();

let channel: Channel | null = null;

export const connectRabbitMQ = async () => {
    try {
        const connection = await amqp.connect({
            protocol: 'amqp',
            hostname: process.env.Rabbitmq_Host || 'localhost',
            port: 5672,
            username: process.env.Rabbitmq_Username,
            password: process.env.Rabbitmq_Password,
        });

        channel = await connection.createChannel();
        console.log("Connected to RabbitMQ");
    } catch (error) {
        console.error("Failed to connect to RabbitMQ:", error);
    }
};

export const publishToQueue = async (queueName: string, message: object) => {
    try {
        if (!channel) {
            console.error("RabbitMQ channel not initialized");
            return;
        }

        await channel.assertQueue(queueName, { durable: true });

        channel.sendToQueue(
            queueName,
            Buffer.from(JSON.stringify(message)),
            { persistent: true }
        );
    } catch (error) {
        console.error("Failed to publish message to queue:", error);
    }
};
