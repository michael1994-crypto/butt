import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import Stripe from "stripe";

admin.initializeApp();

// Initialize Stripe with the secret key from environment variables
// Use functions.config().stripe.secret for deployed functions, 
// and process.env.STRIPE_SECRET_KEY for local development via .env
const stripeSecret = process.env.NODE_ENV === 'production' 
  ? functions.config().stripe.secret 
  : process.env.STRIPE_SECRET_KEY;

if (!stripeSecret) {
  console.error("Stripe secret key not set. Set STRIPE_SECRET_KEY environment variable for local development, and run 'firebase functions:config:set stripe.secret=YOUR_KEY' for deployed functions.");
}

// The "any" is a workaround for a type incompatibility between the Stripe and Firebase SDKs.
const stripe = new Stripe(stripeSecret!, {
  apiVersion: "2024-06-20",
} as any);

// Callable function to create a one-time payment intent
export const createPaymentIntent = functions.https.onCall(
  async (data, context) => {
    // 1. Validate input and authentication
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "You must be logged in to create a payment."
      );
    }

    const { amount, currency } = data;
    const userId = context.auth.uid;

    if (!amount || !currency || !(amount > 0)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "Amount (must be > 0) and currency are required."
      );
    }

    try {
      // 2. Create a PaymentIntent with Stripe
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency,
        automatic_payment_methods: { enabled: true },
        metadata: { userId }, // Store Firebase UID in Stripe metadata
      });
      
      // 3. (Optional but recommended) Store payment info in Firestore
      // This creates a record of the payment attempt.
      const paymentRef = admin.firestore().collection("payments").doc(paymentIntent.id);
      await paymentRef.set({
        userId,
        stripePaymentIntentId: paymentIntent.id,
        amount,
        currency,
        status: paymentIntent.status,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // 4. Return the client secret to the front-end
      return { clientSecret: paymentIntent.client_secret };

    } catch (error: any) {
      console.error("Stripe or Firestore error:", error);
      // It's safer to throw a generic error to the client
      throw new functions.https.HttpsError("internal", "An error occurred while creating the payment. Please try again.");
    }
  }
);
