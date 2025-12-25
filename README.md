<div align="center">
  <h1>💈 Trimio</h1>
  <p><strong>The Modern Barbershop Marketplace Platform</strong></p>
  <p>Connecting customers with the best barbershops in Brazil through intelligent booking, AI assistance, and premium subscription benefits.</p>
  
  <p>
    <a href="#-features">Features</a> •
    <a href="#-tech-stack">Tech Stack</a> •
    <a href="#-getting-started">Getting Started</a> •
    <a href="#-project-structure">Structure</a> •
    <a href="#-roadmap">Roadmap</a>
  </p>
</div>

---

## 🎯 About

**Trimio** is a comprehensive barbershop management and booking platform that revolutionizes how customers discover and book grooming services. Think of it as "iFood for barbershops" - but instead of ordering food, you're booking haircuts and barber services.

What started as a bootcamp project from **FullStackClub** has evolved into a feature-rich platform with:

- 🤖 **AI-Powered Booking Assistant** (Blade) - Book appointments through natural conversation
- 💳 **Stripe Payment Integration** - Secure payments and subscription management
- 📍 **Geolocation Search** - Find barbershops near you
- ⭐ **Reviews & Ratings** - Community-driven quality assurance
- 🏆 **Trimio Exclusive Club** - Premium subscription with perks and discounts

---

## ✨ Features

### For Customers

#### 🔍 **Smart Discovery**

- **Geolocation-based search** - Find barbershops by city, neighborhood, or proximity
- **Advanced filtering** - Search by services, ratings, amenities, and availability
- **Favorites system** - Save your preferred barbershops for quick access
- **Multi-language support** - Available in English, Portuguese, Spanish, French, German, and Italian

#### 💬 **AI Booking Assistant (Blade)**

- **Natural conversation** - Book appointments by chatting with our AI assistant
- **Service recommendations** - Get personalized service suggestions
- **Availability checking** - Real-time slot availability
- **Booking management** - Create, view, and cancel appointments via chat
- **Powered by OpenAI GPT-4** - Intelligent, context-aware responses

#### 📅 **Comprehensive Booking System**

- **Real-time availability** - See barber schedules and available slots
- **Home service booking** - Request at-home grooming services
- **Multi-service bookings** - Book multiple services in one appointment
- **Booking reminders** - Push, SMS, and email notifications
- **Flexible cancellation** - Easy appointment management

#### 💎 **Trimio Exclusive Club (Subscriptions)**

- **Service discounts** - Save on every booking
- **Priority booking** - Get access to premium time slots
- **Free home service** - Complimentary at-home appointments
- **Monthly credits** - Bonus wallet credits each month
- **Flexible plans** - Monthly, quarterly, semi-annual, and annual options

#### 💳 **Seamless Payments**

- **Multiple payment methods** - Credit/debit cards, PIX, cash, or wallet balance
- **Stripe integration** - Secure payment processing
- **Digital wallet** - Store credits and manage balance
- **Referral rewards** - Earn credits by referring friends
- **Transaction history** - Complete payment tracking

#### ⭐ **Reviews & Social Features**

- **Detailed reviews** - Rate services, cleanliness, punctuality, and value
- **Photo uploads** - Share your fresh look
- **Barbershop responses** - Direct feedback from businesses
- **Verified reviews** - Only from confirmed bookings

### For Barbershop Owners

#### 🏪 **Business Management**

- **Multi-barbershop support** - Manage multiple locations
- **Barber profiles** - Showcase your team's skills and specialties
- **Service catalog** - Create and manage service offerings
- **Pricing control** - Set regular and promotional prices
- **Opening hours** - Configure schedules and special dates

#### 📊 **Operations Dashboard**

- **Booking management** - View and manage all appointments
- **Revenue tracking** - Monitor earnings and payment status
- **Customer insights** - View booking history and preferences
- **Barber schedules** - Manage availability and time-off

#### 🎯 **Marketing Tools**

- **Promotional codes** - Create discounts and special offers
- **Featured services** - Highlight popular offerings
- **Amenities showcase** - Display facilities and benefits
- **Gallery management** - Upload and manage photos

---

## 🛠 Tech Stack

### Frontend

- **Next.js 16** - React framework with App Router
- **React 19** - Latest React features
- **TypeScript** - Type-safe development
- **Tailwind CSS 4** - Modern utility-first styling
- **shadcn/ui** - Beautiful, accessible component library
- **Radix UI** - Headless component primitives
- **Lucide React** - Icon library
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **TanStack Query** - Data fetching and caching
- **next-themes** - Dark mode support

### Backend & Database

- **Next.js API Routes** - Serverless API endpoints
- **Prisma** - Type-safe ORM
- **PostgreSQL** - Production database with `pg` adapter
- **Better Auth** - Modern authentication solution
- **next-safe-action** - Type-safe server actions

### AI & Integrations

- **OpenAI GPT-4** - AI assistant (via `@ai-sdk/openai`)
- **Groq** - Alternative AI provider
- **Vercel AI SDK** - Streaming chat and tool calling
- **Stripe** - Payment processing and subscriptions
- **Twilio** - SMS notifications
- **Resend** - Transactional emails

### DevOps & Tools

- **pnpm** - Fast, disk space efficient package manager
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **PWA Support** - Progressive Web App capabilities

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- PostgreSQL database
- Stripe account (for payments)
- OpenAI API key (for AI features)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/YOUR_USERNAME/trimio.git
   cd trimio
   ```

2. **Install dependencies**

   ```bash
   pnpm install
   ```

3. **Set up environment variables**

   Create a `.env` file in the root directory:

   ```env
   # Database
   DATABASE_URL="postgresql://..."

   # Authentication
   BETTER_AUTH_SECRET="your-secret-key"
   BETTER_AUTH_URL="http://localhost:3000"

   # AI
   OPENAI_API_KEY="sk-..."
   GROQ_API_KEY="gsk_..."

   # Stripe
   STRIPE_SECRET_KEY="sk_test_..."
   STRIPE_PUBLISHABLE_KEY="pk_test_..."
   STRIPE_WEBHOOK_SECRET="whsec_..."

   # Notifications
   TWILIO_ACCOUNT_SID="..."
   TWILIO_AUTH_TOKEN="..."
   TWILIO_PHONE_NUMBER="..."

   RESEND_API_KEY="re_..."
   ```

4. **Set up the database**

   ```bash
   pnpm prisma generate
   pnpm prisma db push
   ```

5. **Run the development server**

   ```bash
   pnpm dev
   ```

6. **Open the app**

   Navigate to [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
pnpm build
pnpm start
```

---

## 📁 Project Structure

```
trimio/
├── app/                          # Next.js App Router
│   ├── (protected)/              # Authenticated routes
│   │   ├── barbershop/           # Barbershop pages
│   │   ├── chat/                 # AI assistant
│   │   ├── home/                 # Dashboard
│   │   ├── profile/              # User profile & settings
│   │   ├── search/               # Search & discovery
│   │   └── trims/                # Booking history
│   ├── api/                      # API routes
│   │   ├── chat/                 # AI chat endpoints
│   │   ├── subscription/         # Stripe subscription webhooks
│   │   └── ...
│   └── authentication/           # Auth pages
├── components/                   # React components
│   ├── ui/                       # shadcn/ui components
│   └── ...                       # Feature components
├── lib/                          # Utilities & config
│   ├── actions/                  # Server actions
│   ├── ai/                       # AI system prompts & tools
│   │   ├── system-prompt.ts      # Blade AI personality
│   │   └── tools.ts              # AI function calling tools
│   ├── emails/                   # Email templates
│   ├── validations/              # Zod schemas
│   ├── auth.ts                   # Auth config
│   ├── prisma.ts                 # Database client
│   └── stripe.ts                 # Stripe config
├── prisma/                       # Database
│   └── schema.prisma             # Database schema
├── public/                       # Static assets
└── types/                        # TypeScript types
```

---

## 🗄️ Database Schema Highlights

The platform features a comprehensive database schema with:

- **User Management** - Customer, barber, and owner roles with preferences
- **Barbershop System** - Multi-location support with ratings and reviews
- **Service Catalog** - Categorized services with flexible pricing
- **Booking Engine** - Complete appointment lifecycle management
- **Payment Processing** - Multiple payment methods, wallet, and refunds
- **Subscription Management** - Tiered plans with Stripe integration
- **Review System** - Multi-criteria ratings with photo uploads
- **Notifications** - Multi-channel notification delivery
- **AI Chat** - Conversation history and context persistence
- **Analytics** - Search history and business insights

See [`prisma/schema.prisma`](./prisma/schema.prisma) for the complete schema.

---

## 🎨 Key Features in Development

Based on the schema, upcoming features include:

- ✅ **Multi-language support** - Already implemented
- ✅ **Subscription tiers** - Active with Stripe integration
- ✅ **Home service booking** - Available in platform
- 🚧 **Analytics dashboard** - Data models ready
- 🚧 **Push notifications** - Infrastructure in place
- 🚧 **Wallet & referral system** - Database schema complete
- 🚧 **Barbershop owner portal** - Enhanced management tools
- 🚧 **Advanced search filters** - By specialties and amenities

---

## 🤖 AI Assistant (Blade)

Trimio features **Blade**, an intelligent AI assistant powered by OpenAI GPT-4 that helps users:

- 🔍 Search and discover barbershops
- 📅 Check availability and book appointments
- ❌ Cancel or reschedule bookings
- 💎 Learn about and manage subscriptions
- 💬 Get answers about services and pricing

The AI uses function calling to interact with the platform's backend, providing a seamless conversational booking experience.

---

## 💳 Payment & Subscription System

### Payment Methods

- Credit/Debit Cards (via Stripe)
- PIX (Brazilian instant payment)
- Cash (in-shop)
- Wallet Balance

### Subscription Benefits

- **Service Discounts** - Up to 20% off on bookings
- **Priority Booking** - Access to exclusive time slots
- **Home Service Perks** - Free or discounted at-home appointments
- **Monthly Credits** - Bonus wallet credits
- **No Commitment** - Cancel anytime

---

## 🌍 Localization

Trimio supports multiple languages and regional preferences:

- 🇧🇷 Portuguese (Brazilian) - Primary
- 🇺🇸 English
- 🇪🇸 Spanish
- 🇫🇷 French
- 🇩🇪 German
- 🇮🇹 Italian

---

## 🔐 Security & Privacy

- **Authentication** - Secure auth with Better Auth
- **Password Encryption** - bcrypt hashing
- **Session Management** - Secure token-based sessions
- **Payment Security** - PCI-compliant via Stripe
- **Data Protection** - User data encryption and privacy controls

---

## 📱 Progressive Web App

Trimio is a PWA, offering:

- 📲 Install on mobile devices
- 🔔 Push notifications
- ⚡ Fast, app-like experience
- 📴 Offline capability (coming soon)

---

## 🤝 Contributing

This is a personal project that evolved from a bootcamp, but contributions, issues, and feature requests are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is part of a portfolio and learning journey. Please reach out for usage permissions.

---

## 👨‍💻 Author

**Matheus Barbosa**

This project started as part of the **FullStackClub bootcamp** and has since grown into a comprehensive barbershop marketplace platform with advanced features including AI integration, payment processing, and subscription management.

---

## 🙏 Acknowledgments

- **FullStackClub** - For the initial bootcamp foundation
- **Vercel** - For Next.js and deployment platform
- **Stripe** - For payment infrastructure
- **OpenAI** - For AI capabilities
- **shadcn** - For the beautiful UI components

---

<div align="center">
  <p>Made with ❤️ and lots of ☕</p>
  <p>💈 Trimio - Where Style Meets Technology</p>
</div>
