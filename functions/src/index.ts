import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import Stripe from "stripe";

admin.initializeApp();

// Initialize Stripe with the secret key from function config
// Ensure you've set the secret with: firebase functions:config:set stripe.secret="your_sk_key"
const stripe = new Stripe(functions.config().stripe.secret, {
  apiVersion: "2023-10-16",
});

const APP_PRICE_CENTS = 199; // $1.99
const CURRENCY = "usd";

/**
 * Creates a Stripe Checkout Session for a one-time payment.
 * This function is a v1 callable function.
 */
export const createStripeCheckoutSession = functions.https.onCall(
  async (data, context) => {
    // Check if the user is authenticated.
    if (!context.auth) {
      console.error("Unauthenticated user tried to create checkout session");
      throw new functions.https.HttpsError("unauthenticated", "You must be logged in to create a payment.");
    }
    const userId = context.auth.uid;

    try {
      // Create a Stripe Checkout session
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        mode: "payment",
        line_items: [
          {
            price_data: {
              currency: CURRENCY,
              product_data: {
                name: "Defect Plus Lifetime Access",
              },
              unit_amount: APP_PRICE_CENTS, // Amount in cents
            },
            quantity: 1,
          },
        ],
        // Use environment variables for URLs for portability. These can be set in Firebase.
        // In a real app, these would come from functions.config() or process.env
        success_url: `${process.env.APP_URL || 'http://localhost:9002'}?payment_success=true`,
        cancel_url: `${process.env.APP_URL || 'http://localhost:9002'}/subscribe?payment_cancelled=true`,
        // Pass the Firebase User ID to the session metadata and client_reference_id.
        // This is crucial for linking the Stripe payment to the Firebase user in the webhook.
        metadata: { userId },
        client_reference_id: userId,
      });

      // Return the session ID to the client.
      return { sessionId: session.id };

    } catch (error: any) {
      console.error("Stripe error:", error);
      throw new functions.https.HttpsError("internal", error.message);
    }
  }
);


/**
 * A v1 HTTP function to handle Stripe webhooks.
 * This is more secure than a callable function for webhooks.
 * You would configure this endpoint in your Stripe dashboard.
 */
export const stripeWebhook = functions.https.onRequest(async (req, res) => {
  // Get the signature from the headers
  const sig = req.headers["stripe-signature"];
  const webhookSecret = functions.config().stripe.webhook_secret; // You need to set this secret as well

  if (!sig || !webhookSecret) {
    res.status(400).send("Webhook Error: Missing signature or secret.");
    return;
  }

  let event: Stripe.Event;

  try {
    // Construct the event.
    event = stripe.webhooks.constructEvent(req.rawBody, sig, webhookSecret);
  } catch (err: any) {
    // On error, log and return the error message.
    console.error(`Webhook signature verification failed.`, err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
    return;
  }

  // Handle the checkout.session.completed event
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    // Get the userId from the session's client_reference_id
    const userId = session.client_reference_id;

    if (userId) {
      try {
        // Update the user's document in Firestore to mark the subscription as paid.
        const userRef = admin.firestore().collection("users").doc(userId);
        await userRef.update({ subscriptionStatus: "paid" });
        console.log(`Successfully updated subscription status for user: ${userId}`);
      } catch (dbError) {
        console.error(`Failed to update subscription status for user ${userId}:`, dbError);
        // We still send a success response to Stripe to acknowledge receipt.
        // You might want to add more robust error handling/retry logic here.
      }
    }
  }

  // Acknowledge receipt of the event
  res.json({ received: true });
});
