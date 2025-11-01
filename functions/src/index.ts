import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import Stripe from "stripe";

admin.initializeApp();

// Initialize Stripe with the secret key from environment variables
// Use process.env.STRIPE_SECRET_KEY for local development and deployed functions
const stripeSecret = process.env.STRIPE_SECRET_KEY || functions.config().stripe.secret;
if (!stripeSecret) {
  console.error("Stripe secret key not set. Set STRIPE_SECRET_KEY environment variable.");
}
const stripe = new Stripe(stripeSecret, {
  apiVersion: "2025-04-30",
});

// One-time payment function
export const createPaymentIntent = functions.https.onCall(
  async (data, context) => {
    const { amount, currency, userId } = data;

    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "You must be logged in to create a payment."
      );
    }

    if (!amount || !currency) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Amount and currency are required."
      );
    }

    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency,
        automatic_payment_methods: { enabled: true },
        metadata: { userId },
      });

      // Store payment info in Firestore
      await admin.firestore().collection("payments").doc(paymentIntent.id).set({
        userId,
        amount,
        currency,
        status: paymentIntent.status,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      return { clientSecret: paymentIntent.client_secret };
    } catch (error: any) {
      console.error("Stripe error:", error);
      throw new functions.https.HttpsError("internal", error.message);
    }
  }
);
