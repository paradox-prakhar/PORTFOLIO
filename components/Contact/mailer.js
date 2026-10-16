import emailjs from "@emailjs/browser";
import { EMAIL } from "../../constants";

const mail = ({ name, email, message }) => {
  const serviceId = process.env.NEXT_PUBLIC_SERVICE_ID;
  const templateId = process.env.NEXT_PUBLIC_TEMPLATE_ID;
  const userId = process.env.NEXT_PUBLIC_USER_ID;

  if (serviceId && templateId && userId) {
    return emailjs.send(
      serviceId,
      templateId,
      { name, email, message },
      {
        publicKey: userId,
        limitRate: {
          throttle: 10000, // 10s
        },
      }
    );
  }

  // Graceful fallback to default email client if EmailJS is not configured
  const subject = encodeURIComponent(`Portfolio Message from ${name}`);
  const body = encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
  );
  window.open(`mailto:${EMAIL}?subject=${subject}&body=${body}`, "_self");
  return Promise.resolve({ status: 200 });
};

export default mail;
