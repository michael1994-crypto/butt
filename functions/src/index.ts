
import { onCall } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import Stripe from "stripe";

admin.initializeApp();

// Use environment variable for secret
const stripeSecret = process.env.STRIPE_SECRET_KEY;
if (!stripeSecret) throw new Error("Missing STRIPE_SECRET_KEY");

const stripe = new Stripe(stripeSecret, { apiVersion: "2024-06-20" });

// Type-safe request/response
interface PaymentRequest {
  amount: number;
  currency: string;
}

interface PaymentResponse {
  clientSecret: string;
}

// Callable function
export const createPaymentIntent = onCall<PaymentRequest, Promise<PaymentResponse>>(
  async (request) => {
    // Authentication check
    if (!request.auth?.uid) {
      throw new functions.https.HttpsError("unauthenticated", "You must be logged in to create a payment.");
    }

    const { amount, currency } = request.data;
    const userId = request.auth.uid;

    if (!amount || !currency) throw new functions.https.HttpsError("invalid-argument", "Missing amount or currency");

    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency,
        automatic_payment_methods: { enabled: true },
        metadata: { userId },
      });
      
      if (!paymentIntent.client_secret) {
        throw new Error("PaymentIntent client secret was not created.");
      }

      await admin.firestore().collection("payments").doc(paymentIntent.id).set({
        userId,
        stripePaymentIntentId: paymentIntent.id,
        amount,
        currency,
        status: paymentIntent.status,
        paymentDate: admin.firestore.FieldValue.serverTimestamp(),
      });

      return { clientSecret: paymentIntent.client_secret };
    } catch (err: any) {
      console.error("Stripe error:", err);
      throw new functions.https.HttpsError("internal", err.message);
    }
  }
);
