import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

import { PrismaClient } from "../generated/prisma/client";

// Password hash matching better-auth's bcrypt configuration
async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function generateUUID(): string {
  return crypto.randomUUID();
}

function generateBookingCode(): string {
  return `TRM${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
}

// Cities data
const cities = [
  {
    city: "São Paulo",
    state: "SP",
    neighborhoods: [
      "Jardins",
      "Pinheiros",
      "Vila Madalena",
      "Moema",
      "Itaim Bibi",
      "Perdizes",
      "Consolação",
      "Bela Vista",
      "Vila Mariana",
    ],
    latBase: -23.55,
    lonBase: -46.63,
  },
  {
    city: "Rio de Janeiro",
    state: "RJ",
    neighborhoods: [
      "Leblon",
      "Ipanema",
      "Copacabana",
      "Botafogo",
      "Tijuca",
      "Barra da Tijuca",
      "Flamengo",
      "Laranjeiras",
    ],
    latBase: -22.91,
    lonBase: -43.17,
  },
  {
    city: "Belo Horizonte",
    state: "MG",
    neighborhoods: [
      "Savassi",
      "Lourdes",
      "Funcionários",
      "Serra",
      "Santo Antônio",
      "Buritis",
      "Belvedere",
      "Sion",
    ],
    latBase: -19.92,
    lonBase: -43.94,
  },
  {
    city: "Pouso Alegre",
    state: "MG",
    neighborhoods: [
      "Centro",
      "São Geraldo",
      "Fátima",
      "São João",
      "Santa Rita",
      "Cidade Jardim",
      "Medicina",
      "São Cristóvão",
      "Colinas",
      "Jardim Europa",
      "Belo Horizonte",
      "Foch",
    ],
    latBase: -22.23,
    lonBase: -45.93,
  },
];

// Barbershop names
const barbershopNames = [
  "Barbearia Clássica",
  "The Gentlemen's Cut",
  "Barba & Navalha",
  "Studio Hair Men",
  "Old School Barber",
  "Corte & Estilo",
  "Barbearia Imperial",
  "The Fade House",
  "Barber Kings",
  "Navalha Afiada",
  "Barbearia Elegance",
  "Classic Cuts",
  "Barbearia Premium",
  "The Sharp Edge",
  "Barber Brothers",
  "Cortes & Cia",
  "Barbearia Vintage",
  "Modern Barber",
  "Barbearia Central",
  "The Blade Shop",
  "Barbearia Exclusive",
  "Prime Barber",
  "Barbearia Master",
  "Gold Barber",
  "Barbearia Top",
  "Silver Cuts",
  "Barbearia Express",
  "Royal Barber",
  "Dom Barber",
  "Barba Rija",
  "Corte Certo",
  "Barbearia do João",
  "Estilo Masculino",
  "Barbearia Sul",
  "Barber Style",
  "Corte Premium",
  "Barbearia Moderna",
  "The Barber Shop",
  "Barbearia Tradicional",
  "Corte & Barba",
];

const barberFirstNames = [
  "Carlos",
  "João",
  "Pedro",
  "Lucas",
  "Rafael",
  "Bruno",
  "Felipe",
  "Marcos",
  "André",
  "Thiago",
  "Gabriel",
  "Diego",
  "Leonardo",
  "Gustavo",
  "Ricardo",
  "Fernando",
  "Rodrigo",
  "Daniel",
  "Marcelo",
  "Eduardo",
  "Henrique",
  "Vinícius",
  "Matheus",
  "Paulo",
  "Antônio",
  "José",
  "Francisco",
  "Luiz",
  "Alexandre",
  "Renato",
];

const barberLastNames = [
  "Silva",
  "Santos",
  "Oliveira",
  "Souza",
  "Lima",
  "Pereira",
  "Costa",
  "Ferreira",
  "Almeida",
  "Carvalho",
  "Rodrigues",
  "Gomes",
  "Martins",
  "Araújo",
  "Ribeiro",
  "Nascimento",
  "Mendes",
  "Barbosa",
  "Cardoso",
  "Moreira",
];

const specialtiesList = [
  ["Corte Degradê", "Barba"],
  ["Corte Clássico", "Barba Completa"],
  ["Fade", "Navalhado"],
  ["Corte Social", "Pigmentação"],
  ["Afro", "Tranças"],
  ["Undercut", "Barba Desenhada"],
  ["Low Fade", "Mid Fade"],
  ["High Fade", "Skin Fade"],
  ["Corte Infantil", "Corte Juvenil"],
  ["Barba Lenhador", "Barba Viking"],
];

// Service categories and services
const serviceCategories = [
  {
    name: "Cortes",
    slug: "cortes",
    icon: "scissors",
    description: "Serviços de corte de cabelo",
  },
  {
    name: "Barba",
    slug: "barba",
    icon: "beard",
    description: "Serviços de barba",
  },
  {
    name: "Combos",
    slug: "combos",
    icon: "package",
    description: "Combos e pacotes",
  },
  {
    name: "Tratamentos",
    slug: "tratamentos",
    icon: "spa",
    description: "Tratamentos capilares e faciais",
  },
  {
    name: "Infantil",
    slug: "infantil",
    icon: "child",
    description: "Serviços para crianças",
  },
  {
    name: "Premium",
    slug: "premium",
    icon: "crown",
    description: "Serviços premium exclusivos",
  },
];

const servicesTemplate = [
  {
    name: "Corte Tradicional",
    description: "Corte clássico com tesoura e máquina",
    basePrice: 45,
    duration: 30,
    category: "Cortes",
    isPopular: true,
  },
  {
    name: "Corte Degradê",
    description: "Corte com degradê nas laterais e nuca",
    basePrice: 55,
    duration: 40,
    category: "Cortes",
    isPopular: true,
  },
  {
    name: "Corte Social",
    description: "Corte elegante para ocasiões formais",
    basePrice: 50,
    duration: 35,
    category: "Cortes",
    isPopular: false,
  },
  {
    name: "Corte Navalhado",
    description: "Corte com acabamento à navalha",
    basePrice: 60,
    duration: 45,
    category: "Cortes",
    isPopular: true,
  },
  {
    name: "Low Fade",
    description: "Degradê baixo com transição suave",
    basePrice: 55,
    duration: 40,
    category: "Cortes",
    isPopular: true,
  },
  {
    name: "Mid Fade",
    description: "Degradê médio equilibrado",
    basePrice: 55,
    duration: 40,
    category: "Cortes",
    isPopular: false,
  },
  {
    name: "High Fade",
    description: "Degradê alto marcante",
    basePrice: 55,
    duration: 40,
    category: "Cortes",
    isPopular: false,
  },
  {
    name: "Skin Fade",
    description: "Degradê até a pele, visual moderno",
    basePrice: 65,
    duration: 50,
    category: "Cortes",
    isPopular: true,
  },
  {
    name: "Barba Completa",
    description: "Barba com navalha, toalha quente e hidratação",
    basePrice: 40,
    duration: 30,
    category: "Barba",
    isPopular: true,
  },
  {
    name: "Barba Simples",
    description: "Aparar e alinhar a barba",
    basePrice: 25,
    duration: 15,
    category: "Barba",
    isPopular: false,
  },
  {
    name: "Barba Desenhada",
    description: "Barba com design personalizado",
    basePrice: 50,
    duration: 35,
    category: "Barba",
    isPopular: false,
  },
  {
    name: "Barba + Bigode",
    description: "Tratamento completo de barba e bigode",
    basePrice: 35,
    duration: 25,
    category: "Barba",
    isPopular: false,
  },
  {
    name: "Corte + Barba",
    description: "Corte completo com barba inclusa",
    basePrice: 75,
    duration: 60,
    category: "Combos",
    isPopular: true,
  },
  {
    name: "Corte + Barba + Sobrancelha",
    description: "Combo completo com sobrancelha",
    basePrice: 85,
    duration: 70,
    category: "Combos",
    isPopular: true,
  },
  {
    name: "Combo VIP",
    description: "Corte + Barba + Hidratação + Sobrancelha",
    basePrice: 120,
    duration: 90,
    category: "Combos",
    isPopular: true,
  },
  {
    name: "Combo Noivo",
    description: "Pacote especial para noivos",
    basePrice: 150,
    duration: 120,
    category: "Combos",
    isPopular: false,
  },
  {
    name: "Pigmentação Capilar",
    description: "Pigmentação para cabelo",
    basePrice: 80,
    duration: 45,
    category: "Tratamentos",
    isPopular: false,
  },
  {
    name: "Pigmentação Barba",
    description: "Pigmentação para barba",
    basePrice: 70,
    duration: 40,
    category: "Tratamentos",
    isPopular: false,
  },
  {
    name: "Hidratação Capilar",
    description: "Tratamento hidratante para cabelos",
    basePrice: 35,
    duration: 20,
    category: "Tratamentos",
    isPopular: false,
  },
  {
    name: "Massagem Facial",
    description: "Massagem relaxante facial",
    basePrice: 45,
    duration: 25,
    category: "Tratamentos",
    isPopular: false,
  },
  {
    name: "Limpeza de Pele",
    description: "Limpeza facial profunda",
    basePrice: 60,
    duration: 40,
    category: "Tratamentos",
    isPopular: false,
  },
  {
    name: "Relaxamento Capilar",
    description: "Tratamento para alisar os fios",
    basePrice: 90,
    duration: 60,
    category: "Tratamentos",
    isPopular: false,
  },
  {
    name: "Sobrancelha",
    description: "Design e limpeza da sobrancelha",
    basePrice: 20,
    duration: 15,
    category: "Tratamentos",
    isPopular: true,
  },
  {
    name: "Depilação Nariz/Orelha",
    description: "Depilação com cera",
    basePrice: 15,
    duration: 10,
    category: "Tratamentos",
    isPopular: false,
  },
  {
    name: "Corte Infantil",
    description: "Corte para crianças até 12 anos",
    basePrice: 35,
    duration: 25,
    category: "Infantil",
    isPopular: true,
  },
  {
    name: "Corte Infantil + Desenho",
    description: "Corte com desenho personalizado",
    basePrice: 50,
    duration: 40,
    category: "Infantil",
    isPopular: false,
  },
  {
    name: "Tratamento VIP",
    description: "Experiência premium completa",
    basePrice: 200,
    duration: 150,
    category: "Premium",
    isPopular: false,
  },
  {
    name: "Day Spa Masculino",
    description: "Dia completo de cuidados",
    basePrice: 350,
    duration: 240,
    category: "Premium",
    isPopular: false,
  },
];

const streets = [
  "Rua das Flores",
  "Avenida Brasil",
  "Rua São Paulo",
  "Avenida Paulista",
  "Rua Augusta",
  "Avenida Rio Branco",
  "Rua Oscar Freire",
  "Avenida Atlântica",
  "Rua Visconde de Pirajá",
  "Avenida Afonso Pena",
  "Rua da Consolação",
  "Avenida Nossa Senhora de Copacabana",
  "Rua Padre Chagas",
  "Avenida Getúlio Vargas",
  "Rua Bahia",
  "Rua Minas Gerais",
  "Avenida Dr. Moreira",
  "Rua Coronel Alfredo",
  "Avenida Tuany Toledo",
  "Rua Comendador José Garcia",
];

const amenitiesList = [
  "Wi-Fi",
  "Ar Condicionado",
  "TV",
  "Café",
  "Cerveja",
  "Estacionamento",
  "Música ao Vivo",
  "Videogame",
  "Sinuca",
  "Revistas",
  "Bebidas",
  "Petiscos",
];

async function main() {
  console.log("🌱 Starting comprehensive seed...\n");

  // Clean existing data
  console.log("🗑️  Cleaning existing data...");
  await prisma.message.deleteMany();
  await prisma.chat.deleteMany();
  await prisma.promotionUsage.deleteMany();
  await prisma.promotion.deleteMany();
  await prisma.reviewImage.deleteMany();
  await prisma.review.deleteMany();
  await prisma.bookingService.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.barberService.deleteMany();
  await prisma.service.deleteMany();
  await prisma.barberTimeOff.deleteMany();
  await prisma.barberWorkingHours.deleteMany();
  await prisma.barber.deleteMany();
  await prisma.barberShopOwner.deleteMany();
  await prisma.openingHours.deleteMany();
  await prisma.specialDate.deleteMany();
  await prisma.barberShopImage.deleteMany();
  await prisma.barberShopAmenity.deleteMany();
  await prisma.amenity.deleteMany();
  await prisma.barberShopCategory.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.barberShop.deleteMany();
  await prisma.serviceCategory.deleteMany();
  await prisma.subscriptionInvoice.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.subscriptionBenefit.deleteMany();
  await prisma.subscriptionPlan.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.walletTransaction.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.paymentMethod.deleteMany();
  await prisma.userAddress.deleteMany();
  await prisma.userPreferences.deleteMany();
  await prisma.pushToken.deleteMany();
  await prisma.verification.deleteMany();
  await prisma.account.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  console.log("✅ Cleaned existing data\n");

  // Create test user (Matheus)
  console.log("👤 Creating test user (Matheus)...");
  const hashedPassword = await hashPassword("Matheus@Trimio2025");
  const testUserId = generateUUID();

  const testUser = await prisma.user.create({
    data: {
      id: testUserId,
      name: "Matheus Soares Barbosa",
      email: "matheus@ngtec.com.br",
      phone: "+5535997161414",
      emailVerified: true,
      phoneVerified: true,
      gender: "MALE",
      userType: "CUSTOMER",
      bio: "Sempre em busca do corte perfeito ✂️",
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
    },
  });

  // Create account for test user
  await prisma.account.create({
    data: {
      id: generateUUID(),
      userId: testUserId,
      accountId: testUserId,
      providerId: "credential",
      password: hashedPassword,
    },
  });

  // Create address for test user
  await prisma.userAddress.create({
    data: {
      userId: testUserId,
      label: "Casa",
      street: "Rua Francisco Ernesto Barbosa",
      number: "280",
      complement: "",
      neighborhood: "João Paulo II",
      city: "Pouso Alegre",
      state: "MG",
      zipCode: "37552-067",
      isDefault: true,
      latitude: -22.23,
      longitude: -45.93,
    },
  });

  console.log(`✅ Created test user: ${testUser.name} (${testUser.email})\n`);

  // Create service categories
  console.log("📁 Creating service categories...");
  const createdCategories: { [key: string]: string } = {};
  for (const cat of serviceCategories) {
    const category = await prisma.serviceCategory.create({
      data: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        icon: cat.icon,
        isActive: true,
        order: serviceCategories.indexOf(cat),
      },
    });
    createdCategories[cat.name] = category.id;
  }
  console.log(`✅ Created ${serviceCategories.length} service categories\n`);

  // Create amenities
  console.log("🏠 Creating amenities...");
  const createdAmenities: { [key: string]: string } = {};
  for (const amenity of amenitiesList) {
    const created = await prisma.amenity.create({
      data: {
        name: amenity,
        icon: amenity.toLowerCase().replace(/\s/g, "-"),
      },
    });
    createdAmenities[amenity] = created.id;
  }
  console.log(`✅ Created ${amenitiesList.length} amenities\n`);

  // Create subscription plans
  console.log("💳 Creating subscription plans...");
  // Club Basic - Free plan (no special benefits, just booking)
  const basicPlan = await prisma.subscriptionPlan.create({
    data: {
      name: "Club Basic",
      slug: "club-basic",
      description: "Plano gratuito - Agende seus serviços normalmente",
      features: [
        "Agendar serviços",
        "Histórico de agendamentos",
        "Avaliações e favoritos",
      ],
      price: 0,
      interval: "MONTHLY",
      serviceDiscount: 0,
      priorityBooking: false,
      isFree: true,
      isActive: true,
      isPopular: false,
      order: 0,
      benefits: {
        create: [
          { title: "Agendar serviços", order: 1 },
          { title: "Histórico de agendamentos", order: 2 },
          { title: "Avaliações e favoritos", order: 3 },
        ],
      },
    },
  });

  // Club Pro - R$4,99/month with gold theme
  const proPlan = await prisma.subscriptionPlan.create({
    data: {
      name: "Club Pro",
      slug: "club-pro",
      description: "Benefícios exclusivos para clientes frequentes",
      features: [
        "Agendamento prioritário",
        "1 cupom de até R$10,00 de desconto por mês",
        "Suporte prioritário",
        "Promoções exclusivas",
      ],
      price: 4.99,
      originalPrice: 9.99,
      interval: "MONTHLY",
      serviceDiscount: 0,
      maxMonthlyDiscount: 10,
      priorityBooking: true,
      isActive: true,
      isPopular: true,
      order: 1,
      benefits: {
        create: [
          { title: "Agendamento prioritário", order: 1 },
          { title: "1 cupom R$10,00/mês", order: 2 },
          { title: "Suporte prioritário", order: 3 },
          { title: "Promoções exclusivas", order: 4 },
        ],
      },
    },
  });

  // Club Premium - R$14,99/month with purple diamond theme
  const premiumPlan = await prisma.subscriptionPlan.create({
    data: {
      name: "Club Premium",
      slug: "club-premium",
      description: "A experiência VIP completa do Trimio",
      features: [
        "Agendamento VIP prioritário",
        "3 cupons de até R$10,00 de desconto por mês",
        "Suporte VIP 24/7",
        "Promoções exclusivas premium",
        "Atendimento domiciliar com desconto",
        "Acesso antecipado a novidades",
      ],
      price: 14.99,
      originalPrice: 29.99,
      interval: "MONTHLY",
      serviceDiscount: 0,
      maxMonthlyDiscount: 30,
      homeServiceDiscount: 15,
      priorityBooking: true,
      exclusiveServices: true,
      isActive: true,
      isPopular: false,
      order: 2,
      benefits: {
        create: [
          { title: "Agendamento VIP", order: 1 },
          { title: "3 cupons R$10,00/mês", order: 2 },
          { title: "Suporte VIP 24/7", order: 3 },
          { title: "15% off atendimento domiciliar", order: 4 },
          { title: "Acesso antecipado", order: 5 },
        ],
      },
    },
  });
  console.log("✅ Created 3 subscription plans\n");

  // Create subscription for test user
  const now = new Date();
  const periodEnd = new Date(now);
  periodEnd.setMonth(periodEnd.getMonth() + 1);

  await prisma.subscription.create({
    data: {
      userId: testUserId,
      planId: proPlan.id,
      status: "ACTIVE",
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      totalSavings: 47.5,
      monthlyDiscountUsed: 7.5,
      bookingsWithDiscount: 8,
    },
  });
  console.log("✅ Created subscription for test user\n");

  // Create barbershops
  console.log("🏪 Creating barbershops...\n");

  let barbershopIndex = 0;
  let userIndex = 0;
  const createdBarbershops: { id: string; name: string; city: string }[] = [];
  const createdBarbers: { id: string; name: string; barberShopId: string }[] =
    [];

  // Distribution: SP: 10, RJ: 9, BH: 9, Pouso Alegre: 12
  const barbershopsPerCity: { [key: string]: number } = {
    "São Paulo": 10,
    "Rio de Janeiro": 9,
    "Belo Horizonte": 9,
    "Pouso Alegre": 12,
  };

  for (const cityData of cities) {
    const targetCount = barbershopsPerCity[cityData.city];

    for (let i = 0; i < targetCount; i++) {
      const name = barbershopNames[barbershopIndex % barbershopNames.length];
      const neighborhood =
        cityData.neighborhoods[i % cityData.neighborhoods.length];
      const street = streets[barbershopIndex % streets.length];
      const number = String(Math.floor(Math.random() * 2000) + 100);
      const fullName = `${name} ${cityData.city.split(" ")[0]}`;

      // Randomize attributes
      const isPremium = Math.random() > 0.7;
      const offersHomeService = Math.random() > 0.4;
      const isVerified = Math.random() > 0.2;
      const averageRating = Number((4 + Math.random()).toFixed(1));
      const totalReviews = Math.floor(Math.random() * 300) + 20;
      const totalBookings = Math.floor(Math.random() * 800) + 50;

      // Create owner user
      const ownerFirstName =
        barberFirstNames[userIndex % barberFirstNames.length];
      const ownerLastName = barberLastNames[userIndex % barberLastNames.length];
      const ownerName = `${ownerFirstName} ${ownerLastName}`;
      const ownerIsAlsoBarber = Math.random() > 0.3; // 70% chance owner is also barber
      const ownerUserId = generateUUID();
      const ddd =
        cityData.city === "Pouso Alegre"
          ? "35"
          : cityData.city === "São Paulo"
            ? "11"
            : cityData.city === "Rio de Janeiro"
              ? "21"
              : "31";
      const ownerPhone = `+55${ddd}9${Math.floor(Math.random() * 90000000 + 10000000)}`;
      const ownerEmail = `${ownerFirstName.toLowerCase()}.${ownerLastName.toLowerCase()}${barbershopIndex}@barbershop.com`;

      await prisma.user.create({
        data: {
          id: ownerUserId,
          name: ownerName,
          email: ownerEmail,
          phone: ownerPhone,
          emailVerified: true,
          phoneVerified: true,
          userType: ownerIsAlsoBarber ? "OWNER_BARBER" : "OWNER",
          image: `https://randomuser.me/api/portraits/men/${(userIndex % 99) + 1}.jpg`,
        },
      });

      await prisma.account.create({
        data: {
          id: generateUUID(),
          userId: ownerUserId,
          accountId: ownerUserId,
          providerId: "credential",
          password: await hashPassword("Barber@2025"),
        },
      });

      userIndex++;

      // Create barbershop
      const barbershop = await prisma.barberShop.create({
        data: {
          name: fullName,
          slug: generateSlug(
            `${name}-${cityData.city}-${neighborhood}-${barbershopIndex}`,
          ),
          description: `A melhor barbearia de ${neighborhood}, ${cityData.city}. Ambiente moderno e profissionais qualificados para cuidar do seu visual com excelência.`,
          shortDescription: `Barbearia premium em ${neighborhood}`,
          phone: `+55${ddd}${Math.floor(Math.random() * 90000000 + 10000000)}`,
          whatsapp: `+55${ddd}9${Math.floor(Math.random() * 90000000 + 10000000)}`,
          email: `contato@${generateSlug(fullName)}.com.br`,
          instagram: `@${generateSlug(fullName)}`,
          street,
          number,
          neighborhood,
          city: cityData.city,
          state: cityData.state,
          zipCode: `${Math.floor(Math.random() * 90000) + 10000}-${Math.floor(Math.random() * 900) + 100}`,
          latitude: cityData.latBase + (Math.random() * 0.1 - 0.05),
          longitude: cityData.lonBase + (Math.random() * 0.1 - 0.05),
          status: "ACTIVE",
          isVerified,
          isPremium,
          offersHomeService,
          homeServiceFee: offersHomeService
            ? Math.floor(Math.random() * 30) + 20
            : null,
          homeServiceRadius: offersHomeService
            ? Math.floor(Math.random() * 10) + 5
            : null,
          averageRating,
          totalReviews,
          totalBookings,
          autoConfirmBooking: Math.random() > 0.5,
          minAdvanceBooking: 60,
          maxAdvanceBooking: 43200,
        },
      });

      createdBarbershops.push({
        id: barbershop.id,
        name: barbershop.name,
        city: cityData.city,
      });

      // Create owner record
      await prisma.barberShopOwner.create({
        data: {
          barberShopId: barbershop.id,
          userId: ownerUserId,
        },
      });

      // Create opening hours
      const days = [
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY",
        "SUNDAY",
      ] as const;
      for (const day of days) {
        await prisma.openingHours.create({
          data: {
            barberShopId: barbershop.id,
            dayOfWeek: day,
            openTime: day === "SUNDAY" ? "10:00" : "09:00",
            closeTime: day === "SUNDAY" ? "16:00" : "20:00",
            isClosed: false,
          },
        });
      }

      // Add amenities (random selection)
      const numAmenities = Math.floor(Math.random() * 6) + 3;
      const selectedAmenities = amenitiesList
        .sort(() => Math.random() - 0.5)
        .slice(0, numAmenities);

      for (const amenity of selectedAmenities) {
        await prisma.barberShopAmenity.create({
          data: {
            barberShopId: barbershop.id,
            amenityId: createdAmenities[amenity],
          },
        });
      }

      // Create services for this barbershop
      const shopServices: {
        id: string;
        name: string;
        price: number;
        duration: number;
      }[] = [];
      const numServices = Math.floor(Math.random() * 10) + 15; // 15-25 services
      const selectedServices = servicesTemplate
        .sort(() => Math.random() - 0.5)
        .slice(0, numServices);

      for (const service of selectedServices) {
        const priceVariation = Math.floor(Math.random() * 20) - 10;
        const price = service.basePrice + priceVariation;

        const createdService = await prisma.service.create({
          data: {
            barberShopId: barbershop.id,
            categoryId: createdCategories[service.category],
            name: service.name,
            slug: generateSlug(`${service.name}-${barbershop.id.slice(0, 8)}`),
            description: service.description,
            price,
            durationMinutes: service.duration,
            isActive: true,
            isPopular: service.isPopular,
            order: selectedServices.indexOf(service),
          },
        });
        shopServices.push({
          id: createdService.id,
          name: createdService.name,
          price,
          duration: service.duration,
        });
      }

      // Create barbers (including owner if they're also a barber)
      const numBarbers = Math.floor(Math.random() * 3) + 2; // 2-4 barbers
      let barberCount = 0;

      // If owner is also barber, create barber profile for owner
      if (ownerIsAlsoBarber) {
        const barberSpecialties =
          specialtiesList[Math.floor(Math.random() * specialtiesList.length)];
        const barber = await prisma.barber.create({
          data: {
            barberShopId: barbershop.id,
            userId: ownerUserId,
            bio: `Proprietário e especialista em ${barberSpecialties.join(" e ")} com mais de ${Math.floor(Math.random() * 15) + 5} anos de experiência.`,
            imageUrl: `https://randomuser.me/api/portraits/men/${((userIndex - 1) % 99) + 1}.jpg`,
            specialties: barberSpecialties,
            yearsOfExperience: Math.floor(Math.random() * 15) + 5,
            isActive: true,
            isOwner: true,
            averageRating: Number((4.2 + Math.random() * 0.8).toFixed(1)),
            totalReviews: Math.floor(Math.random() * 150) + 30,
          },
        });
        createdBarbers.push({
          id: barber.id,
          name: ownerName,
          barberShopId: barbershop.id,
        });

        // Assign services to barber
        for (const service of shopServices.slice(
          0,
          Math.floor(Math.random() * 5) + 8,
        )) {
          await prisma.barberService.create({
            data: { barberId: barber.id, serviceId: service.id },
          });
        }

        // Create working hours
        const workDays = [
          "MONDAY",
          "TUESDAY",
          "WEDNESDAY",
          "THURSDAY",
          "FRIDAY",
          "SATURDAY",
        ] as const;
        for (const day of workDays) {
          await prisma.barberWorkingHours.create({
            data: {
              barberId: barber.id,
              dayOfWeek: day,
              startTime: "09:00",
              endTime: "18:00",
              breakStart: "12:00",
              breakEnd: "13:00",
              isWorking: true,
            },
          });
        }
        barberCount++;
      }

      // Create additional barbers
      while (barberCount < numBarbers) {
        const barberFirstName =
          barberFirstNames[userIndex % barberFirstNames.length];
        const barberLastName =
          barberLastNames[userIndex % barberLastNames.length];
        const barberName = `${barberFirstName} ${barberLastName}`;
        const barberUserId = generateUUID();
        const barberPhone = `+55${ddd}9${Math.floor(Math.random() * 90000000 + 10000000)}`;
        const barberEmail = `${barberFirstName.toLowerCase()}.${barberLastName.toLowerCase()}${userIndex}@barber.com`;

        await prisma.user.create({
          data: {
            id: barberUserId,
            name: barberName,
            email: barberEmail,
            phone: barberPhone,
            emailVerified: true,
            phoneVerified: true,
            userType: "BARBER",
            image: `https://randomuser.me/api/portraits/men/${(userIndex % 99) + 1}.jpg`,
          },
        });

        await prisma.account.create({
          data: {
            id: generateUUID(),
            userId: barberUserId,
            accountId: barberUserId,
            providerId: "credential",
            password: await hashPassword("Barber@2025"),
          },
        });

        const barberSpecialties =
          specialtiesList[Math.floor(Math.random() * specialtiesList.length)];
        const barber = await prisma.barber.create({
          data: {
            barberShopId: barbershop.id,
            userId: barberUserId,
            bio: `Especialista em ${barberSpecialties.join(" e ")} com mais de ${Math.floor(Math.random() * 10) + 2} anos de experiência.`,
            imageUrl: `https://randomuser.me/api/portraits/men/${(userIndex % 99) + 1}.jpg`,
            specialties: barberSpecialties,
            yearsOfExperience: Math.floor(Math.random() * 10) + 2,
            isActive: true,
            isOwner: false,
            averageRating: Number((4 + Math.random()).toFixed(1)),
            totalReviews: Math.floor(Math.random() * 100) + 10,
          },
        });
        createdBarbers.push({
          id: barber.id,
          name: barberName,
          barberShopId: barbershop.id,
        });

        // Assign services to barber
        for (const service of shopServices.slice(
          0,
          Math.floor(Math.random() * 5) + 5,
        )) {
          await prisma.barberService.create({
            data: { barberId: barber.id, serviceId: service.id },
          });
        }

        // Create working hours
        const workDays = [
          "MONDAY",
          "TUESDAY",
          "WEDNESDAY",
          "THURSDAY",
          "FRIDAY",
          "SATURDAY",
        ] as const;
        for (const day of workDays) {
          await prisma.barberWorkingHours.create({
            data: {
              barberId: barber.id,
              dayOfWeek: day,
              startTime: "09:00",
              endTime: "18:00",
              breakStart: "12:00",
              breakEnd: "13:00",
              isWorking: true,
            },
          });
        }

        userIndex++;
        barberCount++;
      }

      barbershopIndex++;
      console.log(
        `✅ Created: ${barbershop.name} (${neighborhood}, ${cityData.city}) - ${barberCount} barbers`,
      );
    }
  }

  console.log(`\n📊 Created ${createdBarbershops.length} barbershops total\n`);

  // Create bookings for test user
  console.log("📅 Creating bookings for test user...");

  // Get some barbershops from Pouso Alegre for test user bookings
  const pousoAlegreBarbershops = createdBarbershops.filter(
    (b) => b.city === "Pouso Alegre",
  );
  const bookingBarbershops = pousoAlegreBarbershops.slice(0, 5);

  const bookingStatuses: (
    | "PENDING"
    | "CONFIRMED"
    | "COMPLETED"
    | "CANCELLED"
  )[] = ["CONFIRMED", "COMPLETED", "COMPLETED", "PENDING", "CANCELLED"];

  for (let i = 0; i < bookingBarbershops.length; i++) {
    const shop = bookingBarbershops[i];
    const barber = createdBarbers.find((b) => b.barberShopId === shop.id);
    if (!barber) continue;

    // Get a service for this barbershop
    const service = await prisma.service.findFirst({
      where: { barberShopId: shop.id },
    });
    if (!service) continue;

    const status = bookingStatuses[i];
    const scheduledDate = new Date();

    if (status === "COMPLETED" || status === "CANCELLED") {
      scheduledDate.setDate(
        scheduledDate.getDate() - (i * 7 + Math.floor(Math.random() * 5)),
      );
    } else {
      scheduledDate.setDate(scheduledDate.getDate() + (i + 1) * 2);
    }

    const scheduledTime = `${10 + i}:00`;
    const endTime = `${10 + i + 1}:00`;
    const subtotal = Number(service.price);
    const subscriptionDiscount = status === "COMPLETED" ? subtotal * 0.1 : 0;
    const totalPrice = subtotal - subscriptionDiscount;

    const booking = await prisma.booking.create({
      data: {
        bookingCode: generateBookingCode(),
        userId: testUserId,
        barberShopId: shop.id,
        barberId: barber.id,
        scheduledDate,
        scheduledTime,
        endTime,
        totalDuration: service.durationMinutes,
        isHomeService: false,
        status,
        confirmedAt:
          status === "CONFIRMED" || status === "COMPLETED" ? new Date() : null,
        completedAt: status === "COMPLETED" ? scheduledDate : null,
        cancelledAt: status === "CANCELLED" ? new Date() : null,
        cancellationReason:
          status === "CANCELLED" ? "Imprevisto pessoal" : null,
        subtotal,
        discountAmount: 0,
        homeServiceFee: 0,
        totalPrice,
        subscriptionDiscount,
      },
    });

    await prisma.bookingService.create({
      data: {
        bookingId: booking.id,
        serviceId: service.id,
        price: subtotal,
        duration: service.durationMinutes,
      },
    });

    console.log(
      `✅ Created booking: ${booking.bookingCode} - ${status} at ${shop.name}`,
    );
  }

  console.log("\n🎉 Seed completed successfully!");
  console.log("\n📊 Summary:");
  console.log(`   👤 1 test user (Matheus Soares Barbosa)`);
  console.log(`   🏪 ${createdBarbershops.length} barbershops`);
  console.log(`   ✂️  ${createdBarbers.length} barbers`);
  console.log(`   📁 ${serviceCategories.length} service categories`);
  console.log(`   💳 3 subscription plans`);
  console.log(`   📅 5 bookings for test user`);
  console.log("\n🏙️  Barbershops by city:");
  for (const city of Object.keys(barbershopsPerCity)) {
    console.log(`   - ${city}: ${barbershopsPerCity[city]} barbershops`);
  }
  console.log("\n🔐 Test user credentials:");
  console.log("   Email: matheus@ngtec.com.br");
  console.log("   Phone: +5535997161414");
  console.log("   Password: Matheus@Trimio2025");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
