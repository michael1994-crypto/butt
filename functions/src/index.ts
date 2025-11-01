
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import Stripe from "stripe";

admin.initializeApp();

// It's safer to check if the secret key exists before initializing
const stripeSecret = functions.config().stripe?.secret;
if (!stripeSecret) {
  console.error(
    "CRITICAL: Stripe secret key is not set. Use `firebase functions:config:set stripe.secret=\"your_stripe_secret_key\"`"
  );
}

const stripe = stripeSecret ? new Stripe(stripeSecret, {
  apiVersion: "2024-06-20", // Use a specific, current API version
  typescript: true,
}) : null;


export const createPaymentIntent = functions.https.onCall(
  async (data, context) => {
    if (!stripe) {
      console.error("Stripe is not initialized. STRIPE_SECRET_KEY may be missing.");
      throw new functions.https.HttpsError(
        'internal',
        'The payment service is not configured correctly.'
      );
    }
    
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "You must be logged in to create a payment."
      );
    }

    const { amount, currency } = data;
    const userId = context.auth.uid; // Always use the authenticated user's ID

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

      // Store a record of the payment intent in Firestore
      await admin.firestore().collection("payments").doc(paymentIntent.id).set({
        userId,
        amount,
        currency,
        stripePaymentIntentId: paymentIntent.id,
        status: paymentIntent.status,
        paymentDate: admin.firestore.FieldValue.serverTimestamp(),
      });

      return { clientSecret: paymentIntent.client_secret };
    } catch (error: any) {
      console.error(`Stripe PaymentIntent creation failed for user ${userId}:`, error);
      throw new functions.https.HttpsError("internal", error.message);
    }
  }
);


// The webhook and checkout session functions remain for future use or if you switch back
const webhookSecret = functions.config().stripe?.webhook_secret;

/**
 * Creates a Stripe Checkout Session for a one-time payment.
 */
export const createStripeCheckoutSession = functions.https.onCall(
  async (data, context) => {
    if (!stripe) {
      console.error('Stripe is not initialized. STRIPE_SECRET_KEY may be missing.');
      throw new functions.https.HttpsError(
        'internal',
        'The payment service is not available. Please contact support.'
      );
    }

    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'You must be logged in to create a payment session.'
      );
    }
    
    if (!data.origin) {
        throw new functions.https.HttpsError(
            'invalid-argument',
            'The function must be called with an origin URL.'
        );
    }

    const userId = context.auth.uid;
    const { origin } = data;

    try {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        mode: 'payment',
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: 'Defect Plus - Lifetime Access',
                description: 'Unlimited defect tracking and report generation.',
              },
              unit_amount: 199, // $1.99 in cents
            },
            quantity: 1,
          },
        ],
        client_reference_id: userId,
        success_url: `${origin}/?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/subscribe`,
      });

      if (!session.url) {
        throw new functions.https.HttpsError(
          'internal',
          'Failed to create a checkout session URL.'
        );
      }

      return { url: session.url };
    } catch (error: any) {
      console.error(`Stripe Checkout session creation failed for user ${userId}:`, error);
      throw new functions.https.HttpsError(
        'internal',
        'An error occurred while creating the checkout session: ' + error.message
      );
    }
  }
);


/**
 * Webhook to handle successful payments from Stripe and provision access.
 */
export const stripeWebhook = functions.https.onRequest(
  async (request, response) => {
    if (!stripe || !webhookSecret) {
      console.error('CRITICAL: Stripe or webhook secret is not configured.');
      response.status(500).send('Server configuration error.');
      return;
    }

    const sig = request.headers['stripe-signature'] as string;

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(request.rawBody, sig, webhookSecret);
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      response.status(400).send(`Webhook Error: ${err.message}`);
      return;
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.client_reference_id;

      if (!userId) {
        console.error('CRITICAL: No client_reference_id in checkout.session.completed event.');
        response.status(400).send('Webhook Error: Missing user identifier.');
        return;
      }

      try {
        const userRef = admin.firestore().collection('users').doc(userId);
        await userRef.update({ subscriptionStatus: 'paid' });
        console.log(`Successfully updated subscription for user ${userId} to paid.`);
      } catch (err) {
        console.error(`Error updating user ${userId} subscription status:`, err);
        response.status(500).json({ received: true, error: `Failed to update user: ${err}` });
        return;
      }
    }

    // Handle payment_intent.succeeded for the new Payment Intent flow
    if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        const userId = paymentIntent.metadata.userId;

        if (!userId) {
            console.error('CRITICAL: No userId in payment_intent.succeeded metadata.');
            response.status(400).send('Webhook Error: Missing user identifier in metadata.');
            return;
        }

        try {
            const userRef = admin.firestore().collection('users').doc(userId);
            await userRef.update({ subscriptionStatus: 'paid' });

            const paymentRef = admin.firestore().collection('payments').doc(paymentIntent.id);
            await paymentRef.update({ status: 'succeeded' });

            console.log(`Successfully updated subscription and payment status for user ${userId}.`);
        } catch (err) {
            console.error(`Error handling payment_intent.succeeded for user ${userId}:`, err);
            response.status(500).json({ received: true, error: `Failed to update user/payment: ${err}` });
            return;
        }
    }


    response.json({ received: true });
  }
);
