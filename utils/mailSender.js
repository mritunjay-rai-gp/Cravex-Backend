// const nodemailer=require('nodemailer')
// const mailSender = async (email,subject,message)=>{
//     try{
//         const transporter= nodemailer.createTransport({
//             // host: "smtp.gmail.com",
//             // port:465,
//             // secure:true,
//             service: "gmail",
//             auth: {
//                 user: process.env.EMAIL_USER,
//                 pass: process.env.EMAIL_PASS
//             }
//         });
//         await transporter.sendMail({
//             from: process.env.EMAIL_USER,
//             to: email,
//             subject: subject,
//             html: message,

//         });
//         console.log(" Email sent");
//     } catch (error){
//        console.log("Mail error:",error.message);
       
//     }
// };
// module.exports = mailSender
const SibApiV3Sdk = require('@sendinblue/client');

const client = new SibApiV3Sdk.TransactionalEmailsApi();
client.setApiKey(
  SibApiV3Sdk.TransactionalEmailsApiApiKeys.apiKey,
  process.env.BREVO_API_KEY
);

async function mailSender(to, subject, htmlContent) {
  try {
    await client.sendTransacEmail({
      sender: { email: process.env.EMAIL_USER },
      to: [{ email: to }],
      subject,
      htmlContent,
    });
    console.log("Email sent to:", to);
  } catch (err) {
    console.error("Email error:", err.message);
  }
}

module.exports = mailSender;
