import nodemailer from "nodemailer";
import Feedback from "../models/FeedbackModel.js";

export const submitFeedback = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const feedback = await Feedback.create({
      name,
      email,
      message,
      user: req.user?.userId || null,
    });

    if (process.env.NODEMAILER_EMAIL && process.env.NODEMAILER_PASSWORD) {
      try {
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: process.env.NODEMAILER_EMAIL,
            pass: process.env.NODEMAILER_PASSWORD,
          },
        });

        await transporter.sendMail({
          from: process.env.NODEMAILER_EMAIL,
          to: process.env.NODEMAILER_EMAIL,
          subject: `New customer feedback from ${name}`,
          text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
        });
      } catch (mailError) {
        console.error("Feedback email failed:", mailError.message);
      }
    }

    res.status(201).json({
      success: true,
      message: "Your feedback has been submitted successfully.",
      feedbackId: feedback._id,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to submit feedback.",
      error: error.message,
    });
  }
};
