# Trimio - Business & Technical Planning Document

> **Vision**: Become the "iFood of Barbershops" - a marketplace where customers can discover, compare, and book barbershop services in one place.

---

## Table of Contents

1. [Platform Architecture](#1-platform-architecture)
2. [User Roles & Permissions](#2-user-roles--permissions)
3. [Booking Models](#3-booking-models)
4. [Monetization Strategies](#4-monetization-strategies)
5. [Growth Strategies](#5-growth-strategies)
6. [Feature Roadmap](#6-feature-roadmap)
7. [Technical Implementation Notes](#7-technical-implementation-notes)

---

## 1. Platform Architecture

### 1.1 Mobile App (React Native / Expo)

**Target Users**: Customers primarily, Barbers secondarily

**Core Features**:

- Search & discover barbershops
- View barbershop profiles, services, prices, reviews
- Book appointments or join walk-in queues
- Manage bookings
- Payment processing
- Subscription management (Trimio Club)
- Push notifications
- Favorites & history

### 1.2 Web App (Next.js)

**Target Users**: Barbershop Owners, Managers, and Barbers

**Core Features**:

- Complete barbershop management dashboard
- Calendar & scheduling
- Staff management
- Financial reports & analytics
- Customer relationship management (CRM)
- Marketing tools (promotions, campaigns)
- Inventory management (optional)

### 1.3 Customer Web Portal (Next.js - Same codebase)

**Target Users**: Customers who prefer web

**Core Features**:

- Search & discover barbershops
- Book appointments
- View booking history
- Manage profile & subscription

---

## 2. User Roles & Permissions

### 2.1 Role Hierarchy

```
┌─────────────────────────────────────────────────────────────────┐
│                         CUSTOMER                                 │
│  - Book services                                                 │
│  - Subscribe to Trimio Club                                      │
│  - Leave reviews                                                 │
│  - Join walk-in queues                                           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ (User creates barbershop)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BARBERSHOP OWNER                              │
│  - Full access to barbershop settings                            │
│  - Manage barbers (add, remove, set compensation)                │
│  - View all bookings & financials                                │
│  - Set services & pricing                                        │
│  - Manage promotions                                             │
│  - Access analytics & reports                                    │
│  - Can also be a barber (dual role)                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ (Owner invites barbers)
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         BARBER                                   │
│  - View own schedule & bookings                                  │
│  - Manage own availability                                       │
│  - View own earnings                                             │
│  - See own customer history                                      │
│  - Receive notifications                                         │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Authentication Flow

```
1. User signs up (email/phone/social)
      │
      ▼
2. User is a CUSTOMER by default
      │
      ▼
3. User can "Create Barbershop"
      │
      ▼
4. Barbershop goes to PENDING_APPROVAL status
      │
      ▼
5. Trimio admin reviews & approves
      │
      ▼
6. User becomes OWNER of that barbershop
      │
      ▼
7. Owner chooses:
   ├── "I'm also a barber" → Creates Barber profile linked to themselves
   └── "I only manage" → No barber profile
```

### 2.3 Barber Compensation Models

Owners can choose how to pay their barbers:

| Model                 | Description                                  | Implementation                                                  |
| --------------------- | -------------------------------------------- | --------------------------------------------------------------- |
| **Percentage Cut**    | Barber receives X% of each service           | `barber.commissionPercentage = 60`                              |
| **Fixed Salary**      | Fixed monthly/weekly payment                 | `barber.fixedSalary = 3000` + `barber.salaryPeriod = 'MONTHLY'` |
| **Per-Service Fixed** | Fixed amount per service regardless of price | `barber.perServiceFee = 25`                                     |
| **Hybrid**            | Base salary + commission                     | Combine `fixedSalary` + `commissionPercentage`                  |

### 2.4 Database Schema Updates Needed

```prisma
// Add to Barber model
model Barber {
  // ... existing fields

  // Link to User account (optional - barber may not have app account)
  userId             String?   @unique
  user               User?     @relation(fields: [userId], references: [id])

  // Compensation
  compensationType   CompensationType @default(PERCENTAGE)
  commissionPercentage Decimal?  @db.Decimal(5, 2) // e.g., 60.00 = 60%
  fixedSalary        Decimal?  @db.Decimal(10, 2)
  salaryPeriod       SalaryPeriod?
  perServiceFee      Decimal?  @db.Decimal(10, 2)
}

enum CompensationType {
  PERCENTAGE
  FIXED_SALARY
  PER_SERVICE
  HYBRID
}

enum SalaryPeriod {
  WEEKLY
  BIWEEKLY
  MONTHLY
}

// Add role to User
model User {
  // ... existing fields

  // Barbershop relationships
  ownedBarberShops   BarberShop[]  @relation("OwnerUser")
  barberProfile      Barber?
}

// Update BarberShop
model BarberShop {
  // ... existing fields

  // Owner relationship (linked to User account)
  ownerUserId        String
  ownerUser          User          @relation("OwnerUser", fields: [ownerUserId], references: [id])
}
```

---

## 3. Booking Models

### 3.1 Appointment-Based Booking

Traditional model where customers select a specific date and time.

**Flow**:

1. Customer selects barbershop → service → barber → date/time
2. System checks availability
3. Customer confirms & optionally pays
4. Barber receives notification
5. Reminder sent before appointment

### 3.2 Walk-in Queue System (NEW)

For barbershops that don't take appointments - customers arrive and wait in order.

**Implementation**:

```prisma
model WalkInQueue {
  id            String      @id @default(uuid())
  barberShopId  String
  barberShop    BarberShop  @relation(fields: [barberShopId], references: [id])

  date          DateTime    @db.Date
  isActive      Boolean     @default(true)

  entries       QueueEntry[]

  @@unique([barberShopId, date])
  @@map("walk_in_queue")
}

model QueueEntry {
  id            String       @id @default(uuid())
  queueId       String
  queue         WalkInQueue  @relation(fields: [queueId], references: [id])

  // Customer info (can be registered user or walk-in)
  userId        String?
  user          User?        @relation(fields: [userId], references: [id])
  customerName  String?      // For non-registered walk-ins
  customerPhone String?

  // Queue position
  position      Int
  checkedInAt   DateTime     @default(now())
  estimatedWait Int?         // Minutes

  // Status
  status        QueueStatus  @default(WAITING)
  calledAt      DateTime?
  startedAt     DateTime?
  completedAt   DateTime?
  cancelledAt   DateTime?

  // Service
  barberId      String?
  barber        Barber?      @relation(fields: [barberId], references: [id])
  serviceId     String?
  service       Service?     @relation(fields: [serviceId], references: [id])

  @@index([queueId, status])
  @@map("queue_entry")
}

enum QueueStatus {
  WAITING
  CALLED       // Barber called customer
  IN_SERVICE
  COMPLETED
  NO_SHOW
  CANCELLED
}
```

**Features**:

- **Virtual Queue**: Customers can join queue remotely via app
- **Real-time Position**: See current position and estimated wait time
- **Smart Notifications**: Alert when it's almost their turn
- **Walk-in Registration**: Barbershop can add customers who walk in physically

### 3.3 Hybrid Mode

Barbershops can offer BOTH:

- Morning: Walk-in only
- Afternoon: Appointments only
- Or specific days for each

```prisma
model BarberShop {
  // ... existing fields

  bookingMode        BookingMode  @default(APPOINTMENT)
  walkInSettings     WalkInSettings?
}

enum BookingMode {
  APPOINTMENT      // Only scheduled appointments
  WALK_IN          // Only walk-in queue
  HYBRID           // Both available
}
```

---

## 4. Monetization Strategies

### 4.1 Current Model: Customer Subscription (Trimio Club)

**Current**: R$5/month for up to R$10 discount (max 2 trims)

**Analysis**:

- ✅ Recurring revenue
- ✅ Customer loyalty
- ❌ Low ticket
- ❌ Hard to scale
- ❌ Customers need to see value quickly

**Recommendation**: Keep but make it a **premium tier**. Add a free tier to maximize user acquisition.

---

### 4.2 Recommended Revenue Streams

#### A) Transaction Fee (Per Booking)

Take a small percentage of each booking made through the platform.

| Tier                      | Fee                    | When                 |
| ------------------------- | ---------------------- | -------------------- |
| **Free Barbershops**      | 8-10%                  | Default for all      |
| **Premium Barbershops**   | 3-5%                   | Paying subscribers   |
| **Customer Pays via App** | +2% payment processing | On card/PIX payments |

**Pros**: Scales with usage, aligned incentives
**Cons**: Barbershops may avoid using the platform for bookings

---

#### B) Barbershop Subscription Plans

```
┌────────────────────────────────────────────────────────────────────────────┐
│                           BARBERSHOP PLANS                                  │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  FREE TIER (Starter)                                                        │
│  ├── Basic listing on Trimio                                                │
│  ├── Receive bookings (10% fee per booking)                                 │
│  ├── Up to 2 barbers                                                        │
│  ├── Basic analytics                                                        │
│  └── Trimio branding on profile                                             │
│                                                                             │
│  PRO (R$99/month)                                                           │
│  ├── Everything in Free                                                     │
│  ├── Reduced booking fee (5%)                                               │
│  ├── Unlimited barbers                                                      │
│  ├── Advanced analytics & reports                                           │
│  ├── Priority support                                                       │
│  ├── Custom branding                                                        │
│  ├── Promotional tools                                                      │
│  └── Customer CRM features                                                  │
│                                                                             │
│  PREMIUM (R$249/month)                                                      │
│  ├── Everything in Pro                                                      │
│  ├── Minimal booking fee (2%)                                               │
│  ├── Featured listing in search                                             │
│  ├── WhatsApp integration                                                   │
│  ├── SMS reminders                                                          │
│  ├── API access                                                             │
│  └── Dedicated account manager                                              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

---

#### C) Customer Subscription Tiers (Revised Trimio Club)

```
┌────────────────────────────────────────────────────────────────────────────┐
│                         CUSTOMER SUBSCRIPTIONS                              │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  FREE                                                                       │
│  ├── Search & discover barbershops                                          │
│  ├── Book appointments                                                      │
│  ├── Join walk-in queues                                                    │
│  └── Leave reviews                                                          │
│                                                                             │
│  TRIMIO CLUB (R$9.90/month)                                                 │
│  ├── Everything in Free                                                     │
│  ├── 10% off all services (up to R$15/month)                                │
│  ├── Priority in walk-in queues                                             │
│  ├── Free cancellation up to 1h before                                      │
│  ├── Exclusive promotions                                                   │
│  └── Early access to new barbershops                                        │
│                                                                             │
│  TRIMIO CLUB+ (R$19.90/month)                                               │
│  ├── Everything in Club                                                     │
│  ├── 15% off all services (up to R$30/month)                                │
│  ├── Free home service delivery (where available)                           │
│  ├── VIP badge on profile                                                   │
│  ├── Dedicated support                                                      │
│  └── 1 free service/month at partner barbershops                            │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

---

#### D) Advertising & Promoted Listings

```
┌─────────────────────────────────────────────────────────────────┐
│                    ADVERTISING OPTIONS                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  PROMOTED LISTING                                                │
│  ├── Appear at top of search results                             │
│  ├── R$50-100/week depending on city                             │
│  └── Pay per impression or fixed weekly                          │
│                                                                  │
│  FEATURED BARBERSHOP                                             │
│  ├── Homepage spotlight                                          │
│  ├── "Barbershop of the Week" badge                              │
│  └── R$200-500/week                                              │
│                                                                  │
│  BANNER ADS (Future)                                             │
│  ├── In-app banner for products/services                         │
│  └── Sell to grooming brands                                     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

#### E) Additional Revenue Streams

| Stream                 | Description                         | Potential              |
| ---------------------- | ----------------------------------- | ---------------------- |
| **Payment Processing** | Keep 1-2% of all transactions       | High                   |
| **Gift Cards**         | Sell barbershop gift cards, keep 5% | Medium                 |
| **Product Sales**      | Partner with grooming brands        | Medium                 |
| **Lead Generation**    | Charge for customer contact info    | Low (privacy concerns) |
| **Data Insights**      | Sell anonymized market data         | Future                 |
| **White Label**        | License platform to franchises      | Future                 |

---

### 4.3 Monetization Priority Recommendation

**Phase 1 (Launch - 6 months)**: Focus on GROWTH, not revenue

- Free for all barbershops
- Free for all customers
- Build user base and network effects

**Phase 2 (6-12 months)**: Introduce light monetization

- 5-8% transaction fee on bookings
- Basic barbershop subscription (R$49/month) with lower fees
- Customer subscription with meaningful discounts

**Phase 3 (12+ months)**: Full monetization

- Tiered barbershop plans
- Premium customer subscriptions
- Advertising and promoted listings

---

## 5. Growth Strategies

### 5.1 Attracting Barbershops (Supply Side)

#### A) Zero-Cost Onboarding

```
"List your barbershop for FREE"
├── No setup fees
├── No monthly fees (starter tier)
├── We handle the tech
└── You focus on cutting hair
```

#### B) Value Proposition for Barbershops

| Pain Point           | Trimio Solution                 |
| -------------------- | ------------------------------- |
| Missed calls         | 24/7 online booking             |
| No-shows             | Automated reminders + penalties |
| Manual scheduling    | Digital calendar                |
| No online presence   | Professional profile page       |
| Can't track finances | Built-in analytics              |
| Customer retention   | CRM + marketing tools           |

#### C) Local Outreach (Your City First)

**Ground Game Strategy**:

1. Make a list of all barbershops in your city
2. Visit them in person with a tablet demo
3. Offer to set up their profile FOR FREE
4. Take photos of their shop
5. Onboard their existing customers

**Script**:

> "Hi, I'm building an app to help barbershops get more customers. I'd like to list your shop for free. Can I take a few photos and set up your profile? Your customers can book directly through the app, and you get notifications. No cost, no commitment."

#### D) Referral Program for Barbershops

```
┌─────────────────────────────────────────────────────────────────┐
│  Barbershop refers another barbershop                           │
│  ├── Referrer gets: R$50 credit or 1 month free Pro             │
│  └── New shop gets: 1 month free Pro trial                      │
└─────────────────────────────────────────────────────────────────┘
```

#### E) Social Proof & Case Studies

- Feature successful barbershops on social media
- Share metrics: "Barbershop X got 50 new customers this month"
- Video testimonials

---

### 5.2 Attracting Customers (Demand Side)

#### A) First Booking Incentive

```
┌─────────────────────────────────────────────────────────────────┐
│  "R$10 OFF YOUR FIRST TRIM"                                      │
│  ├── New users get R$10 credit                                   │
│  ├── Valid for 30 days                                           │
│  └── Min booking value R$25                                      │
└─────────────────────────────────────────────────────────────────┘
```

#### B) Referral Program for Customers

```
┌─────────────────────────────────────────────────────────────────┐
│  "Invite friends, get free trims"                               │
│  ├── Referrer gets: R$10 credit per friend                      │
│  ├── Friend gets: R$10 off first booking                        │
│  └── Cap: R$100/month in referral credits                       │
└─────────────────────────────────────────────────────────────────┘
```

#### C) Gamification

```
┌─────────────────────────────────────────────────────────────────┐
│  LOYALTY BADGES                                                  │
│  ├── "First Trim" - Complete first booking                      │
│  ├── "Regular" - 5 bookings                                     │
│  ├── "VIP" - 20 bookings                                        │
│  ├── "Legend" - 50 bookings                                     │
│  └── Each badge unlocks perks                                   │
│                                                                  │
│  STREAKS                                                         │
│  ├── Monthly trim streak                                        │
│  └── Bonus credits for maintaining streaks                      │
└─────────────────────────────────────────────────────────────────┘
```

#### D) Strategic Partnerships

| Partner                   | Value Exchange           |
| ------------------------- | ------------------------ |
| **Gyms**                  | Cross-promote to members |
| **Men's clothing stores** | Discount bundles         |
| **Dating apps**           | "Look your best" promos  |
| **Corporate offices**     | B2B wellness packages    |

#### E) Content Marketing

- Instagram/TikTok with hair styling tips
- "Best barbershops in [City]" blog posts
- Before/after transformations

---

### 5.3 Network Effects Strategy

The marketplace becomes more valuable as both sides grow:

```
More Barbershops → More Choices for Customers → More Customers
       ↑                                              │
       └──────────────────────────────────────────────┘
                    More Customers → Attract More Barbershops
```

**Critical Mass Targets by City**:
| City Size | Barbershops Needed | Customers Needed |
|-----------|-------------------|------------------|
| Small (<100k pop) | 10-20 | 500-1000 |
| Medium (100k-500k) | 30-50 | 2000-5000 |
| Large (>500k) | 100+ | 10000+ |

**Strategy**: Dominate one city before expanding.

---

### 5.4 Low-Cost Marketing Tactics

| Tactic                             | Cost     | Effort | Impact    |
| ---------------------------------- | -------- | ------ | --------- |
| Personal visits to barbershops     | $0       | High   | Very High |
| WhatsApp groups with barbers       | $0       | Medium | High      |
| Instagram organic posts            | $0       | Medium | Medium    |
| Google My Business for barbershops | $0       | Low    | Medium    |
| Referral program                   | Variable | Low    | High      |
| Local Facebook groups              | $0       | Low    | Medium    |
| Flyers at barbershops              | $50-100  | Low    | Medium    |
| TikTok viral content               | $0       | High   | Variable  |

---

## 6. Feature Roadmap

### Phase 1: MVP (Current)

- [x] Customer registration & authentication
- [x] Barbershop listings
- [x] Appointment booking
- [x] Payment processing (Stripe)
- [x] Customer subscriptions
- [ ] Walk-in queue system
- [ ] Barber mobile experience

### Phase 2: Growth Features

- [ ] Barbershop dashboard (web)
- [ ] Owner/Barber role separation
- [ ] Barber compensation tracking
- [ ] Advanced analytics
- [ ] Referral program
- [ ] Push notifications optimization
- [ ] WhatsApp integration

### Phase 3: Monetization Features

- [ ] Barbershop subscription plans
- [ ] Transaction fees
- [ ] Promoted listings
- [ ] Advertisement system

### Phase 4: Scale Features

- [ ] Multi-city expansion tools
- [ ] Franchise management
- [ ] API for integrations
- [ ] AI-powered recommendations
- [ ] Inventory management

---

## 7. Technical Implementation Notes

### 7.1 Platform Split

| Platform       | Technology          | Repository                 |
| -------------- | ------------------- | -------------------------- |
| Mobile App     | React Native + Expo | `trimio-mobile`            |
| Web Dashboard  | Next.js             | `trimio-web` (current)     |
| Shared Backend | Next.js API Routes  | `trimio-web`               |
| Shared Types   | TypeScript          | Shared package or monorepo |

**Recommendation**: Convert to **monorepo** using Turborepo:

```
trimio/
├── apps/
│   ├── mobile/      # React Native app
│   ├── web/         # Next.js customer web + dashboard
│   └── admin/       # Internal admin panel
├── packages/
│   ├── database/    # Prisma schema + client
│   ├── api/         # Shared API types
│   ├── ui/          # Shared UI components
│   └── utils/       # Shared utilities
└── turbo.json
```

### 7.2 API Architecture

Keep API in Next.js for now. When scaling:

- Extract to separate service if needed
- Use tRPC for type-safe API calls
- Consider GraphQL for complex queries

### 7.3 Real-time Features (Queue System)

For walk-in queue updates:

- **Option A**: Pusher/Ably (simple, paid)
- **Option B**: Socket.io with Node server
- **Option C**: Supabase Realtime (if using Supabase)
- **Option D**: Polling (simplest, less ideal UX)

**Recommendation**: Start with Pusher for MVP, migrate if costs grow.

---

## Summary: Key Decisions to Make

1. **Booking Model**: Support both appointment AND walk-in queue?
2. **Monetization Start**: When to introduce fees? (Recommend: after 50+ barbershops)
3. **Barber Accounts**: Do barbers need their own accounts or just owner manages?
4. **Mobile Platform**: React Native, Expo, or Flutter?
5. **City Focus**: Which city to dominate first?

---

## Next Steps

1. [ ] Finalize user role schema updates
2. [ ] Design walk-in queue system
3. [ ] Create barbershop onboarding flow
4. [ ] Build barbershop dashboard MVP
5. [ ] Start local barbershop outreach
6. [ ] Set up referral program infrastructure

---

_Document created: December 2024_
_Last updated: December 2024_
