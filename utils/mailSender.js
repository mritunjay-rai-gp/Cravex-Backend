const nodemailer=require('nodemailer')
const mailSender = async (email,subject,message)=>{
    try{
        const transporter= nodemailer.createTransport({
            // host: "smtp.gmail.com",
            // port:465,
            // secure:true,
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: subject,
            html: message,

        });
        console.log(" Email sent");
    } catch (error){
       console.log("Mail error:",error.message);
       
    }
};
module.exports = mailSender