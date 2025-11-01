
import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import Stripe from "stripe";
import { defineSecret } from 'firebase-functions/params';

admin.initializeApp();

const stripeSecret = defineSecret("STRIPE_SECRET_KEY");

// Type-safe request/response
interface PaymentRequest {
  amount: number;
  currency: string;
}

interface PaymentResponse {
  clientSecret: string;
}

// Callable function
export const createPaymentIntent = onCall<PaymentRequest, Promise<PaymentResponse>>({secrets: [stripeSecret]},
  async (request) => {
    // Authentication check
    if (!request.auth?.uid) {
      throw new HttpsError("unauthenticated", "You must be logged in to create a payment.");
    }
    
    // Initialize Stripe inside the function handler
    const stripe = new Stripe(stripeSecret.value(), { apiVersion: "2024-06-20" });

    const { amount, currency } = request.data;
    const userId = request.auth.uid;

    if (!amount || !currency) throw new HttpsError("invalid-argument", "Missing amount or currency");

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
      throw new HttpsError("internal", err.message);
    }
  }
);
