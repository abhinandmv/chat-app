import amqp from 'amqplib';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

export const startSendOtpConsumer = async () => {
    try{
        const connection = await amqp.connect({
            protocol:'amqp',
            hostname: process.env.Rabbitmq_Host || 'localhost',
            port : 5672,
            username: process.env.Rabbitmq_Username,
            password : process.env.Rabbitmq_Password,
        });

        const channel = await connection.createChannel()

        const queueName = "send-otp";

        await channel.assertQueue(queueName,{durable:true});

        console.log("Mail Service consumer started,Listening for otp emails");
        channel.consume(queueName, async (message) => {
            if(message){
                try{
                    const {to,subject,body} = JSON.parse(message.content.toString());

                    const transporter = nodemailer.createTransport({
                        host:"smtp.gmail.com",
                        port:465,
                        auth: {
                            user: process.env.EMAIL_USER,
                            pass: process.env.EMAIL_PASS,
                        },
                    });

                    await transporter.sendMail({
                        from: "Chat App",
                        to,
                        subject,
                        text: body,
                    })
                    console.log(`OTP email sent to ${to}`);
                    channel.ack(message);
                } catch (error) {
                    console.error("Error occurred while sending OTP email:", error);
                }
            }
        });

    }catch(error){
        console.log("Failed to start Send OTP consumer", error);
    }
}
