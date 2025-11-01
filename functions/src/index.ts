// src/index.ts
import Stripe from "stripe";
import { https } from "firebase-functions/v2";
import * as admin from "firebase-admin";

admin.initializeApp();

// Replace this with your actual secret or use Secret Manager
const stripeSecret = process.env.STRIPE_SECRET_KEY || "sk_test_..."; 
const stripe = new Stripe(stripeSecret, { apiVersion: "2023-10-16" });

// Create Checkout Session
export const createStripeCheckoutSession = https.onRequest(async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "subscription",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "Your App Subscription",
            },
            unit_amount: 199, // $1.99 in cents
            recurring: { interval: "month" },
          },
          quantity: 1,
        },
      ],
      success_url: "https://yourapp.com/success",
      cancel_url: "https://yourapp.com/cancel",
    });
    res.json({ url: session.url });
  } catch (error: any) {
    console.error("Error creating checkout session:", error);
    res.status(500).json({ error: error.message });
  }
});

// Stripe Webhook
export const stripeWebhook = https.onRequest(async (req, res) => {
  const sig = req.headers["stripe-signature"] as string | undefined;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "whsec_...";

  let event: Stripe.Event;

  try {
    if (!sig) throw new Error("Missing Stripe signature");
    event = stripe.webhooks.constructEvent(req.rawBody, sig, webhookSecret);

    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object as Stripe.Checkout.Session;
        console.log("Checkout session completed:", session.id);
        break;
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.status(200).send("Webhook received");
  } catch (err: any) {
    console.error("Webhook error:", err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});
