import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import Stripe from 'stripe';

admin.initializeApp();

const stripeSecret = process.env.STRIPE_SECRET_KEY;
if (!stripeSecret) {
  console.error(
    'Stripe secret key is not set. Please set the STRIPE_SECRET_KEY environment variable.'
  );
}
const stripe = new Stripe(stripeSecret!, {
  apiVersion: '2024-06-20',
  typescript: true,
});

export const createStripeCheckoutSession = functions.https.onCall(
  async (data, context) => {
    // 1. Validate authentication
    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'You must be logged in to create a payment.'
      );
    }
    const userId = context.auth.uid;
    const { origin } = data; // Get origin from client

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
              },
              unit_amount: 199, // $1.99 in cents
            },
            quantity: 1,
          },
        ],
        // The client_reference_id is used by the webhook to identify the user
        client_reference_id: userId,
        // In a real app, these would be dynamic and include the report ID
        success_url: `${origin}/?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/subscribe`,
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
      console.error('Stripe Checkout Session error:', error);
      throw new functions.https.HttpsError(
        'internal',
        'An error occurred while creating the checkout session.'
      );
    }
  }
);

// Webhook to handle successful payments from Stripe
// This would be deployed as a separate HTTP function.
export const stripeWebhook = functions.https.onRequest(
  async (request, response) => {
    const sig = request.headers['stripe-signature'] as string;
    let event;

    try {
      event = stripe.webhooks.constructEvent(
        request.rawBody,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET!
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
        console.error('No client_reference_id in checkout session.');
        response.status(400).send('Webhook Error: Missing user identifier.');
        return;
      }

      // Fulfill the purchase: update the user's subscription status in Firestore
      try {
        const userRef = admin.firestore().collection('users').doc(userId);
        await userRef.update({ subscriptionStatus: 'paid' });
        console.log(`Successfully updated subscription for user ${userId}`);
      } catch (err) {
        console.error(`Error updating user ${userId}:`, err);
        response.status(500).json({ received: true, error: err });
        return;
      }
    }

    response.json({ received: true });
  }
);
