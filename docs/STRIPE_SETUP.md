# Stripe Integration Setup Guide

## Required Dependencies

Install the Stripe package:

```bash
npm install stripe@^17.5.0
```

## Environment Variables

Add the following environment variables to your `.env` file:

```env
# Stripe
STRIPE_SECRET_KEY=sk_test_xxx          # Your Stripe secret key
STRIPE_WEBHOOK_SECRET=whsec_xxx        # Webhook signing secret
NEXT_PUBLIC_APP_URL=http://localhost:3000  # Your app URL (for redirects)
```

## Stripe Dashboard Setup

### 1. Create a Stripe Account

- Go to [stripe.com](https://stripe.com) and create an account
- Switch to Test mode for development

### 2. Get API Keys

- Go to **Developers > API keys**
- Copy the **Secret key** (starts with `sk_test_`)
- Add it to your `.env` as `STRIPE_SECRET_KEY`

### 3. Create Product & Price

**Option A: Via Stripe Dashboard**

1. Go to **Products > Add product**
2. Create "Trimio Exclusive" product:
   - Name: `Trimio Exclusive`
   - Description: `Maximum savings on every cut`
3. Add a recurring price:
   - Amount: `R$ 4.90`
   - Billing period: `Monthly`
4. Copy the **Price ID** (starts with `price_`)

**Option B: Via Stripe CLI**

```bash
stripe products create --name="Trimio Exclusive" --description="Maximum savings on every cut"

stripe prices create \
  --product=prod_xxx \
  --unit-amount=490 \
  --currency=brl \
  --recurring[interval]=month
```

### 4. Update Database with Stripe IDs

After creating the product and price in Stripe, update your database:

```sql
UPDATE subscription_plan
SET
  stripe_product_id = 'prod_xxx',
  stripe_price_id = 'price_xxx'
WHERE slug = 'trimio-exclusive';
```

Or via Prisma:

```typescript
await prisma.subscriptionPlan.update({
  where: { slug: "trimio-exclusive" },
  data: {
    stripeProductId: "prod_xxx",
    stripePriceId: "price_xxx",
  },
});
```

### 5. Set Up Webhooks

**For Local Development:**

```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Login to Stripe
stripe login

# Forward webhooks to your local server
stripe listen --forward-to localhost:3000/api/subscription/webhook
```

Copy the webhook signing secret (starts with `whsec_`) and add to `.env` as `STRIPE_WEBHOOK_SECRET`.

**For Production:**

1. Go to **Developers > Webhooks**
2. Click **Add endpoint**
3. Enter URL: `https://yourdomain.com/api/subscription/webhook`
4. Select events to listen:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
5. Copy the signing secret and add to production `.env`

### 6. Configure Billing Portal

1. Go to **Settings > Billing > Customer portal**
2. Enable the customer portal
3. Configure allowed actions:
   - Cancel subscription
   - Update payment method
   - View invoices

## Database Migration

Run the Prisma migration to add Stripe fields:

```bash
npx prisma db push
# or
npx prisma migrate dev --name add-stripe-fields
```

## Seed Subscription Plans

Run the seed script to create the subscription plans:

```bash
npx tsx prisma/seed-plans.ts
```

## Testing

### Test Cards

Use these test card numbers in Stripe's test mode:

| Card Number         | Behavior  |
| ------------------- | --------- |
| 4242 4242 4242 4242 | Success   |
| 4000 0000 0000 0002 | Decline   |
| 4000 0000 0000 3220 | 3D Secure |

Use any future expiry date and any 3-digit CVC.

### Test the Flow

1. Go to `/profile/subscription`
2. Click "Subscribe Now" on Trimio Exclusive
3. Complete checkout with test card
4. Verify subscription is active
5. Test cancel/reactivate

## API Routes

| Route                        | Method | Description                       |
| ---------------------------- | ------ | --------------------------------- |
| `/api/subscription`          | GET    | Get user's subscription           |
| `/api/subscription/plans`    | GET    | Get all available plans           |
| `/api/subscription/checkout` | POST   | Create Stripe checkout session    |
| `/api/subscription/cancel`   | POST   | Cancel or reactivate subscription |
| `/api/subscription/portal`   | POST   | Open Stripe billing portal        |
| `/api/subscription/webhook`  | POST   | Handle Stripe webhooks            |

## Troubleshooting

### "Model verification does not exist"

Run `npx prisma generate` to regenerate the Prisma client.

### Webhook signature verification failed

Make sure `STRIPE_WEBHOOK_SECRET` matches the webhook endpoint's signing secret.

### Checkout redirect not working

Ensure `NEXT_PUBLIC_APP_URL` is set correctly and matches Stripe's allowed redirect URLs.
