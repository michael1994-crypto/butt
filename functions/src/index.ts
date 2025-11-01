import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import Stripe from 'stripe';

admin.initializeApp();

// It's recommended to set the Stripe secret key in Firebase environment variables
// firebase functions:config:set stripe.secret="your_stripe_secret_key"
// For local development, you can use a .env file, which is loaded by the emulator.
const stripeSecret = process.env.STRIPE_SECRET_KEY;
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

// The non-null assertion (!) is used here because we've checked for the key's existence.
// The SDK expects a string, not string | undefined.
const stripe = new Stripe(stripeSecret!, {
  apiVersion: '2024-06-20',
  typescript: true,
});

/**
 * Creates a Stripe Checkout Session for a one-time payment.
 */
export const createStripeCheckoutSession = functions.https.onCall(
  async (data, context) => {
    if (!stripeSecret) {
      console.error('CRITICAL: Stripe secret key is not set. The function cannot initialize Stripe.');
      throw new functions.https.HttpsError(
        'internal',
        'The server is missing critical configuration. Please contact support.'
      );
    }
    // 1. Validate authentication
    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'You must be logged in to create a payment.'
      );
    }
    const userId = context.auth.uid;
    const { origin } = data; // Get origin from client to construct success/cancel URLs

    if (!origin) {
        throw new functions.https.HttpsError('invalid-argument', 'The function must be called with an origin URL.');
    }

    try {
      // 2. Create a Stripe Checkout Session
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
        // IMPORTANT: This ID is used by the webhook to identify which user to provision.
        client_reference_id: userId,
        // In a real app, these would be dynamic and could include a report ID, etc.
        success_url: `${origin}/?session_id={CHECKOUT_SESSION_ID}`, // Redirect back to dashboard on success
        cancel_url: `${origin}/subscribe`, // Return to subscribe page on cancellation
      });

      // 3. Return the session URL to the client
      if (!session.url) {
        throw new functions.https.HttpsError(
          'internal',
          'Could not create a checkout session.'
        );
      }
      return { url: session.url };
    } catch (error: any) {
      console.error('Stripe Checkout Session creation error:', error);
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
    if (!webhookSecret) {
        console.error('CRITICAL: Stripe webhook secret is not set. Cannot process webhooks.');
        response.status(500).send('Webhook secret not configured.');
        return;
    }
    
    const sig = request.headers['stripe-signature'] as string;
    
    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        request.rawBody,
        sig,
        webhookSecret
      );
    } catch (err: any) {
      console.error('Webhook signature verification failed.', err.message);
      response.status(400).send(`Webhook Error: ${err.message}`);
      return;
    }

    // Handle the checkout.session.completed event
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.client_reference_id;

      if (!userId) {
        console.error('CRITICAL: No client_reference_id in checkout.session.completed event. Cannot provision user.');
        response.status(400).send('Webhook Error: Missing user identifier.');
        return;
      }

      // Fulfill the purchase: update the user's subscription status in Firestore
      try {
        const userRef = admin.firestore().collection('users').doc(userId);
        await userRef.update({ subscriptionStatus: 'paid' });
        console.log(`Successfully updated subscription for user ${userId} to paid.`);
      } catch (err) {
        console.error(`Error updating user ${userId} subscription status:`, err);
        // Respond with 500 to let Stripe know it failed and it will retry.
        response.status(500).json({ received: true, error: `Failed to update user: ${err}` });
        return;
      }
    }

    response.json({ received: true });
  }
);
