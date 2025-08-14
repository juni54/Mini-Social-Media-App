import nodemailer from 'nodemailer';

export async function sendTestEmail(req, res) {
   
  try {
    let transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'jch93101@gmail.com',
        pass: 'gxnc hfhu owxl uqyf'
      }
    });

    let mailOptions = {
      from: '"jch93101@gmail.com',
      to: req.body.to,  // email address from request body
      subject: 'Test Email from Nodemailer',
      text: 'Yeh ek test email hai, Nodemailer se bheja gaya.'
    };

    let info = await transporter.sendMail(mailOptions);

    res.status(200).json({ message: 'Email sent successfully!', messageId: info.messageId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Email sending failed' });
  }
}
