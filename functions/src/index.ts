
import * as admin from "firebase-admin";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { defineSecret } from 'firebase-functions/params';
import Stripe from "stripe";

admin.initializeApp();

const stripeSecret = defineSecret("STRIPE_SECRET_KEY");

// Callable function to create a Stripe checkout session
export const createStripeCheckoutSession = onCall(
  { secrets: [stripeSecret] },
  async (request) => {
    // Check authentication
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "You must be logged in to create a payment.");
    }

    const userId = request.auth.uid;

    // Validate data
    const { amount, currency } = request.data;
    if (!amount || !currency) {
      throw new HttpsError("invalid-argument", "Missing amount or currency.");
    }

    try {
      const stripe = new Stripe(stripeSecret.value(), { apiVersion: "2024-06-20" });

      // Create checkout session
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        mode: "payment",
        line_items: [
          {
            price_data: {
              currency,
              product_data: {
                name: "Defect Plus Lifetime Access",
              },
              unit_amount: amount,
            },
            quantity: 1,
          },
        ],
        success_url: `${process.env.APP_URL || 'http://localhost:9002'}?payment_success=true`,
        cancel_url: `${process.env.APP_URL || 'http://localhost:9002'}/subscribe?payment_cancelled=true`,
        metadata: { userId },
        client_reference_id: userId,
      });

      return { sessionId: session.id };
    } catch (error: any) {
      console.error("Stripe error:", error);
      throw new HttpsError("internal", error.message);
    }
  }
);

// Stripe webhook endpoint for handling payment events
export const stripeWebhook = onCall(
  { secrets: [stripeSecret] },
  async (request) => {
    
    const stripe = new Stripe(stripeSecret.value(), { apiVersion: "2024-06-20" });
    
    // This is a placeholder. In a real application, you would verify the webhook
    // signature and handle the event (e.g., update the user's subscription status in Firestore).
    
    console.log("Stripe webhook received:", request.data);

    // Example: Handling a checkout.session.completed event
    const event = request.data;
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const userId = session.client_reference_id;

      if (userId) {
        try {
          const userRef = admin.firestore().collection("users").doc(userId);
          await userRef.update({ subscriptionStatus: "paid" });
          console.log(`Successfully updated subscription status for user: ${userId}`);
        } catch (dbError) {
          console.error(`Failed to update subscription status for user ${userId}:`, dbError);
          // Optionally, throw an error to signal failure to Stripe for retry.
          // throw new HttpsError("internal", "Database update failed.");
        }
      }
    }
    
    return { message: "Webhook processed" };
  }
);
