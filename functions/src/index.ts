// src/index.ts
import Stripe from "stripe";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import * as functions from "firebase-functions";

admin.initializeApp();

const stripe = new Stripe(functions.config().stripe.secret, {
  apiVersion: "2023-10-16",
});

export const createStripeCheckoutSession = onCall(async (data, context) => {
  if (!context.auth) {
    throw new HttpsError("unauthenticated", "You must be logged in.");
  }
  
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "Defect Plus - Lifetime Access",
            },
            unit_amount: 199, // $1.99 in cents
          },
          quantity: 1,
        },
      ],
      success_url: `${functions.config().app.url}/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${functions.config().app.url}/subscribe`,
      client_reference_id: context.auth.uid,
    });
    return { url: session.url };
  } catch (error: any) {
    console.error("Error creating checkout session:", error);
    throw new HttpsError("internal", error.message);
  }
});


export const stripeWebhook = functions.https.onRequest(async (req, res) => {
  const sig = req.headers["stripe-signature"];
  const webhookSecret = functions.config().stripe.webhook_secret;

  let event: Stripe.Event;

  try {
    if (!sig) throw new Error("Missing Stripe signature");
    event = stripe.webhooks.constructEvent(req.rawBody, sig, webhookSecret);

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const clientReferenceId = session.client_reference_id;

      if (clientReferenceId) {
        const userRef = admin.firestore().collection("users").doc(clientReferenceId);
        await userRef.update({ subscriptionStatus: "paid" });
        console.log(`Updated subscription status for user: ${clientReferenceId}`);
      }
    }

    res.status(200).send({ received: true });
  } catch (err: any) {
    console.error("Webhook error:", err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});
