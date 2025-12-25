export interface Barbershop {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  logoUrl: string;
  bannerUrl: string;
  phone: string;
  whatsapp?: string;
  instagram?: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  latitude: number;
  longitude: number;
  isVerified: boolean;
  isPremium: boolean;
  offersHomeService: boolean;
  homeServiceFee?: number;
  averageRating: number;
  totalReviews: number;
  totalBookings: number;
  distance: string;
  isOpen: boolean;
  priceRange: string;
  amenities: string[];
  barbers: Barber[];
}

export interface Barber {
  id: string;
  name: string;
  imageUrl: string;
  bio: string;
  specialties: string[];
  yearsOfExperience: number;
  averageRating: number;
  totalReviews: number;
}

export interface Booking {
  id: string;
  bookingCode: string;
  barberShopId: string;
  barbershop: Barbershop;
  barber: Barber;
  services: BookingService[];
  scheduledDate: string;
  scheduledTime: string;
  endTime: string;
  totalDuration: number;
  isHomeService: boolean;
  status:
    | "PENDING"
    | "CONFIRMED"
    | "IN_PROGRESS"
    | "COMPLETED"
    | "CANCELLED"
    | "NO_SHOW";
  subtotal: number;
  discountAmount: number;
  homeServiceFee: number;
  totalPrice: number;
  subscriptionDiscount: number;
  customerNotes?: string;
}

export interface BookingService {
  id: string;
  name: string;
  price: number;
  duration: number;
}

export interface Service {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  promotionalPrice?: number;
  durationMinutes: number;
  imageUrl?: string;
  isPopular: boolean;
  categoryId: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  icon: string;
  imageUrl?: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  slug: string;
  description: string;
  features: string[];
  price: number;
  originalPrice?: number;
  interval: "MONTHLY" | "QUARTERLY" | "SEMI_ANNUAL" | "ANNUAL";
  serviceDiscount: number;
  maxMonthlyDiscount: number;
  homeServiceDiscount: number;
  priorityBooking: boolean;
  freeHomeService: boolean;
  monthlyCredits: number;
  isPopular: boolean;
  isFree: boolean;
}

export interface UserSubscription {
  id: string;
  plan: SubscriptionPlan;
  status: "ACTIVE" | "CANCELLED" | "EXPIRED" | "PAUSED" | "TRIAL";
  currentPeriodStart: string;
  currentPeriodEnd: string;
  totalSavings: number;
  monthlyDiscountUsed: number;
  bookingsWithDiscount: number;
}

export interface SubscriptionInvoice {
  id: string;
  amount: number;
  status: "PENDING" | "COMPLETED" | "FAILED";
  paidAt: string | null;
  dueDate: string;
}

export interface CouponUsage {
  id: string;
  code: string;
  discountApplied: number;
  bookingCode: string;
  usedAt: string;
}

export interface PaymentMethod {
  id: string;
  type: "CREDIT_CARD" | "DEBIT_CARD" | "PIX";
  cardLastFour?: string;
  cardBrand?: string;
  isDefault: boolean;
}

export interface UserAddress {
  id: string;
  label: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  isDefault: boolean;
}

export interface Notification {
  id: string;
  type:
    | "BOOKING_REMINDER"
    | "BOOKING_CONFIRMED"
    | "BOOKING_CANCELLED"
    | "PROMOTION"
    | "SUBSCRIPTION"
    | "REVIEW_REQUEST"
    | "GENERAL";
  title: string;
  body: string;
  imageUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: "MALE" | "FEMALE" | "OTHER";
  bio?: string;
  memberSince: string;
  totalTrims: number;
  favoriteShops: number;
  walletBalance: number;
  referralCode: string;
  subscription?: UserSubscription;
  addresses: UserAddress[];
  paymentMethods: PaymentMethod[];
}

const mockBarbers: Barber[] = [
  {
    id: "b1",
    name: "John Smith",
    imageUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
    bio: "Master barber with 10+ years of experience specializing in classic cuts and hot towel shaves.",
    specialties: ["Classic Cuts", "Hot Towel Shave", "Beard Styling"],
    yearsOfExperience: 10,
    averageRating: 4.9,
    totalReviews: 156,
  },
  {
    id: "b2",
    name: "Mike Johnson",
    imageUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop",
    bio: "Creative stylist passionate about modern fades and contemporary styles.",
    specialties: ["Modern Fades", "Hair Design", "Coloring"],
    yearsOfExperience: 7,
    averageRating: 4.8,
    totalReviews: 98,
  },
  {
    id: "b3",
    name: "Carlos Rivera",
    imageUrl:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop",
    bio: "Specializes in precision fades and line-ups. Award-winning barber.",
    specialties: ["Precision Fades", "Line-ups", "Beard Trim"],
    yearsOfExperience: 8,
    averageRating: 4.7,
    totalReviews: 134,
  },
];

export const mockBarbershops: Barbershop[] = [
  {
    id: "1",
    name: "Classic Cuts Barbershop",
    slug: "classic-cuts-barbershop",
    description:
      "A traditional barbershop experience with modern amenities. We pride ourselves on precision cuts and exceptional service.",
    shortDescription: "Traditional barbershop with modern amenities",
    logoUrl:
      "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=100&h=100&fit=crop",
    bannerUrl:
      "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800&h=400&fit=crop",
    phone: "(11) 99999-1234",
    whatsapp: "5511999991234",
    instagram: "@classiccuts",
    street: "Rua Augusta",
    number: "1234",
    neighborhood: "Consolação",
    city: "São Paulo",
    state: "SP",
    zipCode: "01304-001",
    latitude: -23.5505,
    longitude: -46.6333,
    isVerified: true,
    isPremium: false,
    offersHomeService: true,
    homeServiceFee: 30,
    averageRating: 4.8,
    totalReviews: 234,
    totalBookings: 1250,
    distance: "0.5 km",
    isOpen: true,
    priceRange: "$$",
    amenities: ["Wi-Fi", "AC", "TV", "Coffee"],
    barbers: [mockBarbers[0], mockBarbers[2]],
  },
  {
    id: "2",
    name: "The Gentleman's Den",
    slug: "the-gentlemans-den",
    description:
      "Premium grooming experience for the modern gentleman. Luxury services in an elegant setting.",
    shortDescription: "Premium grooming for the modern gentleman",
    logoUrl:
      "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=100&h=100&fit=crop",
    bannerUrl:
      "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&h=400&fit=crop",
    phone: "(11) 99999-5678",
    whatsapp: "5511999995678",
    instagram: "@gentlemansden",
    street: "Alameda Santos",
    number: "567",
    neighborhood: "Jardim Paulista",
    city: "São Paulo",
    state: "SP",
    zipCode: "01419-000",
    latitude: -23.5629,
    longitude: -46.6544,
    isVerified: true,
    isPremium: true,
    offersHomeService: true,
    homeServiceFee: 50,
    averageRating: 4.9,
    totalReviews: 412,
    totalBookings: 2100,
    distance: "1.2 km",
    isOpen: true,
    priceRange: "$$$",
    amenities: ["Wi-Fi", "AC", "TV", "Coffee", "Beer", "Parking"],
    barbers: [mockBarbers[1]],
  },
  {
    id: "3",
    name: "Urban Edge Barbers",
    slug: "urban-edge-barbers",
    description:
      "Contemporary barbershop focused on modern styles and urban culture.",
    shortDescription: "Modern styles for urban culture",
    logoUrl:
      "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=100&h=100&fit=crop",
    bannerUrl:
      "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800&h=400&fit=crop",
    phone: "(11) 99999-9012",
    instagram: "@urbanedge",
    street: "Rua Oscar Freire",
    number: "789",
    neighborhood: "Pinheiros",
    city: "São Paulo",
    state: "SP",
    zipCode: "05409-011",
    latitude: -23.5617,
    longitude: -46.6722,
    isVerified: true,
    isPremium: false,
    offersHomeService: false,
    averageRating: 4.6,
    totalReviews: 189,
    totalBookings: 890,
    distance: "2.0 km",
    isOpen: false,
    priceRange: "$$",
    amenities: ["Wi-Fi", "AC", "Music"],
    barbers: [mockBarbers[2]],
  },
  {
    id: "4",
    name: "Royal Shave Co.",
    slug: "royal-shave-co",
    description:
      "Experience the art of traditional barbering with a royal touch. Specializing in hot towel shaves.",
    shortDescription: "Traditional barbering with a royal touch",
    logoUrl:
      "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=100&h=100&fit=crop",
    bannerUrl:
      "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=800&h=400&fit=crop",
    phone: "(11) 99999-3456",
    whatsapp: "5511999993456",
    instagram: "@royalshave",
    street: "Av. Paulista",
    number: "1000",
    neighborhood: "Bela Vista",
    city: "São Paulo",
    state: "SP",
    zipCode: "01310-100",
    latitude: -23.5614,
    longitude: -46.6558,
    isVerified: true,
    isPremium: true,
    offersHomeService: true,
    homeServiceFee: 40,
    averageRating: 4.7,
    totalReviews: 156,
    totalBookings: 780,
    distance: "3.5 km",
    isOpen: true,
    priceRange: "$$$",
    amenities: ["Wi-Fi", "AC", "TV", "Coffee", "Whisky"],
    barbers: [mockBarbers[0], mockBarbers[1]],
  },
];

export const mockBookings: Booking[] = [
  {
    id: "1",
    bookingCode: "TRM-123456",
    barberShopId: "1",
    barbershop: mockBarbershops[0],
    barber: mockBarbers[0],
    services: [
      { id: "s1", name: "Haircut", price: 35, duration: 30 },
      { id: "s2", name: "Beard Trim", price: 20, duration: 15 },
    ],
    scheduledDate: "2024-12-20",
    scheduledTime: "14:30",
    endTime: "15:15",
    totalDuration: 45,
    isHomeService: false,
    status: "CONFIRMED",
    subtotal: 55,
    discountAmount: 5.5,
    homeServiceFee: 0,
    totalPrice: 49.5,
    subscriptionDiscount: 5.5,
  },
  {
    id: "2",
    bookingCode: "TRM-789012",
    barberShopId: "2",
    barbershop: mockBarbershops[1],
    barber: mockBarbers[1],
    services: [{ id: "s3", name: "Premium Haircut", price: 55, duration: 45 }],
    scheduledDate: "2024-12-10",
    scheduledTime: "10:00",
    endTime: "10:45",
    totalDuration: 45,
    isHomeService: false,
    status: "COMPLETED",
    subtotal: 55,
    discountAmount: 0,
    homeServiceFee: 0,
    totalPrice: 55,
    subscriptionDiscount: 0,
  },
  {
    id: "3",
    bookingCode: "TRM-345678",
    barberShopId: "3",
    barbershop: mockBarbershops[2],
    barber: mockBarbers[2],
    services: [
      { id: "s4", name: "Fade Haircut", price: 40, duration: 40 },
      { id: "s5", name: "Line Up", price: 15, duration: 10 },
    ],
    scheduledDate: "2024-11-28",
    scheduledTime: "16:00",
    endTime: "16:50",
    totalDuration: 50,
    isHomeService: false,
    status: "COMPLETED",
    subtotal: 55,
    discountAmount: 5.5,
    homeServiceFee: 0,
    totalPrice: 49.5,
    subscriptionDiscount: 5.5,
  },
  {
    id: "4",
    bookingCode: "TRM-901234",
    barberShopId: "1",
    barbershop: mockBarbershops[0],
    barber: mockBarbers[0],
    services: [{ id: "s2", name: "Beard Trim", price: 25, duration: 20 }],
    scheduledDate: "2024-11-15",
    scheduledTime: "11:30",
    endTime: "11:50",
    totalDuration: 20,
    isHomeService: false,
    status: "CANCELLED",
    subtotal: 25,
    discountAmount: 0,
    homeServiceFee: 0,
    totalPrice: 25,
    subscriptionDiscount: 0,
  },
];

export const mockServices: Service[] = [
  {
    id: "1",
    name: "Classic Haircut",
    slug: "classic-haircut",
    description: "Traditional haircut with scissors and clippers",
    price: 35,
    durationMinutes: 30,
    isPopular: true,
    categoryId: "1",
  },
  {
    id: "2",
    name: "Beard Trim",
    slug: "beard-trim",
    description: "Shape and trim your beard to perfection",
    price: 25,
    durationMinutes: 20,
    isPopular: true,
    categoryId: "2",
  },
  {
    id: "3",
    name: "Haircut + Beard",
    slug: "haircut-beard",
    description: "Complete grooming package",
    price: 55,
    promotionalPrice: 49,
    durationMinutes: 45,
    isPopular: true,
    categoryId: "1",
  },
  {
    id: "4",
    name: "Hot Towel Shave",
    slug: "hot-towel-shave",
    description: "Relaxing traditional straight razor shave",
    price: 40,
    durationMinutes: 30,
    isPopular: false,
    categoryId: "3",
  },
  {
    id: "5",
    name: "Fade Haircut",
    slug: "fade-haircut",
    description: "Modern fade with clean lines",
    price: 40,
    durationMinutes: 40,
    isPopular: true,
    categoryId: "1",
  },
];

export const mockCategories: ServiceCategory[] = [
  { id: "1", name: "Haircut", slug: "haircut", icon: "scissor" },
  { id: "2", name: "Beard", slug: "beard", icon: "beard" },
  { id: "3", name: "Shave", slug: "shave", icon: "razor" },
  { id: "4", name: "Coloring", slug: "coloring", icon: "color" },
  { id: "5", name: "Kids", slug: "kids", icon: "kids" },
  { id: "6", name: "Styling", slug: "styling", icon: "styling" },
];

export const mockSubscriptionPlans: SubscriptionPlan[] = [
  {
    id: "plan-free",
    name: "Free",
    slug: "free",
    description: "Access to all barbershops",
    features: [
      "Browse all barbershops",
      "Book appointments",
      "Rate and review",
      "Save favorites",
    ],
    price: 0,
    interval: "MONTHLY",
    serviceDiscount: 0,
    maxMonthlyDiscount: 0,
    homeServiceDiscount: 0,
    priorityBooking: false,
    freeHomeService: false,
    monthlyCredits: 0,
    isPopular: false,
    isFree: true,
  },
  {
    id: "plan-exclusive",
    name: "Trimio Exclusive",
    slug: "trimio-exclusive",
    description: "Maximum savings on every cut",
    features: [
      "10% off on all services",
      "Up to R$10 cashback/month",
      "15% off home service fees",
      "Priority booking",
      "Exclusive member promotions",
      "Virtual membership card",
    ],
    price: 4.9,
    interval: "MONTHLY",
    serviceDiscount: 10,
    maxMonthlyDiscount: 10,
    homeServiceDiscount: 15,
    priorityBooking: true,
    freeHomeService: false,
    monthlyCredits: 0,
    isPopular: true,
    isFree: false,
  },
];

export const mockSubscriptionInvoices: SubscriptionInvoice[] = [
  {
    id: "inv-1",
    amount: 4.9,
    status: "COMPLETED",
    paidAt: "2024-12-01T10:00:00Z",
    dueDate: "2024-12-01",
  },
  {
    id: "inv-2",
    amount: 4.9,
    status: "COMPLETED",
    paidAt: "2024-11-01T10:00:00Z",
    dueDate: "2024-11-01",
  },
  {
    id: "inv-3",
    amount: 4.9,
    status: "COMPLETED",
    paidAt: "2024-10-01T10:00:00Z",
    dueDate: "2024-10-01",
  },
];

export const mockCouponUsages: CouponUsage[] = [
  {
    id: "cu-1",
    code: "WELCOME10",
    discountApplied: 5.5,
    bookingCode: "TRM-123456",
    usedAt: "2024-12-15T14:30:00Z",
  },
  {
    id: "cu-2",
    code: "MEMBER5",
    discountApplied: 4.0,
    bookingCode: "TRM-345678",
    usedAt: "2024-11-28T16:00:00Z",
  },
];

export const mockNotifications: Notification[] = [
  {
    id: "n1",
    type: "BOOKING_REMINDER",
    title: "Appointment Tomorrow",
    body: "Don't forget your appointment at Classic Cuts tomorrow at 14:30",
    isRead: false,
    createdAt: "2024-12-19T10:00:00Z",
  },
  {
    id: "n2",
    type: "PROMOTION",
    title: "Weekend Special! 🎉",
    body: "Get 20% off all services this weekend with code WEEKEND20",
    isRead: false,
    createdAt: "2024-12-18T09:00:00Z",
  },
  {
    id: "n3",
    type: "SUBSCRIPTION",
    title: "Welcome to Trimio Premium!",
    body: "Your subscription is now active. Enjoy 15% off on all bookings!",
    isRead: true,
    createdAt: "2024-12-15T14:00:00Z",
  },
];

export const mockUser: User = {
  id: "1",
  name: "João Silva",
  email: "joao.silva@example.com",
  image:
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
  phone: "(11) 99999-8888",
  dateOfBirth: "1990-05-15",
  gender: "MALE",
  bio: "Sempre em busca do corte perfeito ✂️",
  memberSince: "2023",
  totalTrims: 24,
  favoriteShops: 3,
  walletBalance: 45.5,
  referralCode: "JOAO2024",
  subscription: {
    id: "sub-1",
    plan: mockSubscriptionPlans[1],
    status: "ACTIVE",
    currentPeriodStart: "2024-12-01",
    currentPeriodEnd: "2025-01-01",
    totalSavings: 47.5,
    monthlyDiscountUsed: 7.5,
    bookingsWithDiscount: 8,
  },
  addresses: [
    {
      id: "addr-1",
      label: "Casa",
      street: "Rua das Flores",
      number: "123",
      complement: "Apto 42",
      neighborhood: "Jardim Paulista",
      city: "São Paulo",
      state: "SP",
      zipCode: "01419-001",
      isDefault: true,
    },
    {
      id: "addr-2",
      label: "Trabalho",
      street: "Av. Paulista",
      number: "1000",
      neighborhood: "Bela Vista",
      city: "São Paulo",
      state: "SP",
      zipCode: "01310-100",
      isDefault: false,
    },
  ],
  paymentMethods: [
    {
      id: "pm-1",
      type: "CREDIT_CARD",
      cardLastFour: "4242",
      cardBrand: "Visa",
      isDefault: true,
    },
    {
      id: "pm-2",
      type: "PIX",
      isDefault: false,
    },
  ],
};
