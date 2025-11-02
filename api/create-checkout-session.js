const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end('Method Not Allowed');
  const { tier } = req.body;
  const priceId = tier === 'starter' ? process.env.STRIPE_PRICE_STARTER : process.env.STRIPE_PRICE_PRO;
  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: process.env.SUCCESS_URL || 'https://yash-kumar-gen-ai.vercel.app/success',
      cancel_url: process.env.CANCEL_URL || 'https://yash-kumar-gen-ai.vercel.app/cancel',
    });
    res.status(200).json({ id: session.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};