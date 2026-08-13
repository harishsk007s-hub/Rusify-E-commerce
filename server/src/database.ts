export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice: number;
  discount: number;
  weight: string;
  image: string;
  description: string;
  ingredients: string;
  rating: number;
  reviewsCount: number;
  bestSeller?: boolean;
  featured?: boolean;
}

export interface Order {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  items: {
    productId: string;
    name: string;
    quantity: number;
    price: number;
  }[];
  subtotal: number;
  discountApplied: number;
  shippingCharge: number;
  total: number;
  paymentMethod: string;
  createdAt: Date;
  status: string;
}

export const CATEGORIES = [
  { id: "offers", name: "Offers", image: "/assets/category_offers.svg" },
  { id: "appalam", name: "Appalam", image: "/assets/category_appalam.svg" },
  { id: "millets", name: "Millet Products", image: "/assets/category_millets.svg" },
  { id: "pickles", name: "Pickles", image: "/assets/category_pickles.svg" },
  { id: "vadagam", name: "Vadagam", image: "/assets/category_vadagam.svg" },
  { id: "combos", name: "Combo Packs", image: "/assets/category_combos.svg" },
  { id: "cosmetics", name: "Cosmetics", image: "/assets/category_cosmetics.svg" },
  { id: "dryfish", name: "Dry Fish", image: "/assets/category_dryfish.svg" }
];

export const PRODUCTS: Product[] = [
  // Appalam
  {
    id: "app-01",
    name: "Vinoth Special Pepper Appalam",
    category: "appalam",
    price: 60,
    originalPrice: 70,
    discount: 14,
    weight: "200g",
    image: "/assets/category_appalam.svg",
    description: "Traditional hand-rolled crisp papad seasoned with spicy cracked black pepper from Kerala. Adds a delicious spicy kick to any traditional lunch.",
    ingredients: "Urad Dal Flour, Black Pepper, Salt, Rice Flour, Asafoetida, Sesame Oil.",
    rating: 4.8,
    reviewsCount: 142,
    bestSeller: true,
    featured: true
  },
  {
    id: "app-02",
    name: "Vibrant Garlic Appalam",
    category: "appalam",
    price: 65,
    originalPrice: 75,
    discount: 13,
    weight: "200g",
    image: "/assets/category_appalam.svg",
    description: "Crispy Urad Dal appalam infused with fresh garlic paste. An aromatic twist that complements hot rice and sambar perfectly.",
    ingredients: "Urad Dal Flour, Fresh Garlic, Green Chillies, Salt, Sodium Bicarbonate, Rice Flour.",
    rating: 4.6,
    reviewsCount: 88,
    bestSeller: false,
    featured: true
  },
  {
    id: "app-03",
    name: "Traditional Plain Appalam",
    category: "appalam",
    price: 50,
    originalPrice: 55,
    discount: 9,
    weight: "200g",
    image: "/assets/category_appalam.svg",
    description: "Authentic double-appalam (double horse style) South Indian papadum. Puffs up beautifully when fried, light and crunchy.",
    ingredients: "Premium Urad Dal Flour, Salt, Rice Flour, Sesame Oil, Asafoetida.",
    rating: 4.9,
    reviewsCount: 215,
    bestSeller: true,
    featured: false
  },
  {
    id: "app-04",
    name: "Jeera Masala Appalam",
    category: "appalam",
    price: 58,
    originalPrice: 65,
    discount: 10,
    weight: "200g",
    image: "/assets/category_appalam.svg",
    description: "Crispy flatbreads infused with the cooling taste of hand-ground Cumin seeds (Jeera) and local spices.",
    ingredients: "Urad Dal Flour, Cumin Seeds, Green Chilli, Salt, Asafoetida, Rice Flour.",
    rating: 4.5,
    reviewsCount: 64,
    bestSeller: false,
    featured: false
  },
  {
    id: "app-05",
    name: "Red Chilli Appalam",
    category: "appalam",
    price: 62,
    originalPrice: 70,
    discount: 11,
    weight: "200g",
    image: "/assets/category_appalam.svg",
    description: "Spicy appalam dried with local red chilli powder. Perfect crunchy bites with a spicy kick.",
    ingredients: "Urad Dal, Red Chilli Powder, Salt, Rice Flour, Sesame Oil.",
    rating: 4.7,
    reviewsCount: 52,
    bestSeller: false,
    featured: false
  },
  {
    id: "app-06",
    name: "Double Urad Plain Appalam (Large)",
    category: "appalam",
    price: 75,
    originalPrice: 85,
    discount: 11,
    weight: "250g",
    image: "/assets/category_appalam.svg",
    description: "Extra large urad dal appalams, double rolled for thickness and crunch. Traditional feast size.",
    ingredients: "Premium Urad Dal, Salt, Rice Flour, Asafoetida, Raising agent.",
    rating: 4.8,
    reviewsCount: 119,
    bestSeller: false,
    featured: false
  },

  // Sweets
  {
    id: "swt-01",
    name: "Pure Ghee Mysore Pak",
    category: "sweets",
    price: 180,
    originalPrice: 200,
    discount: 10,
    weight: "250g",
    image: "/assets/category_sweets.svg",
    description: "The king of South Indian sweets. Melt-in-the-mouth texture made with rich chickpea flour, organic sugar, and premium pure ghee.",
    ingredients: "Chickpea Flour (Besan), Pure Ghee, Sugar, Cardamom.",
    rating: 4.9,
    reviewsCount: 320,
    bestSeller: true,
    featured: true
  },
  {
    id: "swt-02",
    name: "Traditional Tirunelveli Halwa",
    category: "sweets",
    price: 160,
    originalPrice: 180,
    discount: 11,
    weight: "250g",
    image: "/assets/category_sweets.svg",
    description: "Famous wheat halwa made using the traditional slow-cook method, loaded with ghee and cashew nuts. Tastes best when served warm.",
    ingredients: "Wheat Milk extract, Pure Ghee, Sugar, Cashew Nuts, Cardamom.",
    rating: 4.8,
    reviewsCount: 245,
    bestSeller: true,
    featured: true
  },
  {
    id: "swt-03",
    name: "Jaggery Coconut Burfi",
    category: "sweets",
    price: 140,
    originalPrice: 160,
    discount: 12,
    weight: "250g",
    image: "/assets/category_sweets.svg",
    description: "Soft and aromatic coconut squares made using freshly grated coconut and organic palm jaggery. Healthy and sweet.",
    ingredients: "Grated Coconut, Palm Jaggery, Cardamom Powder, Ghee.",
    rating: 4.7,
    reviewsCount: 112,
    bestSeller: false,
    featured: false
  },
  {
    id: "swt-04",
    name: "Traditional Adhirasam",
    category: "sweets",
    price: 130,
    originalPrice: 150,
    discount: 13,
    weight: "5 pcs (250g)",
    image: "/assets/category_sweets.svg",
    description: "Authentic festival sweet made from fermented rice batter and jaggery syrup, deep-fried to soft, chewy perfection.",
    ingredients: "Raw Rice Flour, Jaggery, Cardamom, Dry Ginger, Ghee, Oil.",
    rating: 4.8,
    reviewsCount: 148,
    bestSeller: true,
    featured: false
  },
  {
    id: "swt-05",
    name: "Srivilliputhur Milk Peda",
    category: "sweets",
    price: 170,
    originalPrice: 190,
    discount: 10,
    weight: "250g",
    image: "/assets/category_sweets.svg",
    description: "Rich milk sweet concentrated from pure cow's milk and sugar. A Srivilliputhur geographic specialty.",
    ingredients: "Concentrated Cow's Milk, Sugar, Cardamom.",
    rating: 4.9,
    reviewsCount: 184,
    bestSeller: false,
    featured: false
  },
  {
    id: "swt-06",
    name: "Premium Kaju Katli (Cardamom)",
    category: "sweets",
    price: 220,
    originalPrice: 250,
    discount: 12,
    weight: "250g",
    image: "/assets/category_sweets.svg",
    description: "Diamond-shaped cashew treats, enhanced with freshly ground cardamom powder.",
    ingredients: "Premium Cashew Nuts, Sugar, Cardamom, Ghee.",
    rating: 4.7,
    reviewsCount: 97,
    bestSeller: false,
    featured: false
  },

  // Snacks
  {
    id: "snk-01",
    name: "Butter Kai Murukku",
    category: "snacks",
    price: 110,
    originalPrice: 130,
    discount: 15,
    weight: "200g",
    image: "/assets/category_snacks.svg",
    description: "Traditional hand-twisted crispy snack made by local women artisans. Flavoured with pure butter and cumin seeds.",
    ingredients: "Rice Flour, Roasted Gram Flour, Butter, Cumin Seeds, Asafoetida, Salt, Coconut Oil.",
    rating: 4.9,
    reviewsCount: 189,
    bestSeller: true,
    featured: true
  },
  {
    id: "snk-02",
    name: "Madurai Special Mixture",
    category: "snacks",
    price: 95,
    originalPrice: 110,
    discount: 13,
    weight: "250g",
    image: "/assets/category_snacks.svg",
    description: "The ultimate savory mixture containing spicy Sev, Kara Boondi, roasted peanuts, fried gram, cashews, and fresh curry leaves.",
    ingredients: "Gram Flour, Rice Flour, Peanuts, Cashew Nuts, Fried Gram, Curry Leaves, Chilli Powder, Salt, Asafoetida.",
    rating: 4.7,
    reviewsCount: 156,
    bestSeller: true,
    featured: false
  },
  {
    id: "snk-03",
    name: "Crispy Ribbon Pakoda",
    category: "snacks",
    price: 90,
    originalPrice: 100,
    discount: 10,
    weight: "200g",
    image: "/assets/category_snacks.svg",
    description: "Crunchy ribbon-shaped savory stripes flavored with crushed garlic and chilli. A perfect tea-time snack.",
    ingredients: "Rice Flour, Gram Flour, Chilli Powder, Butter, Ajwain (Omam), Garlic, Salt, Oil.",
    rating: 4.6,
    reviewsCount: 94,
    bestSeller: false,
    featured: false
  },
  {
    id: "snk-04",
    name: "Thenkuzhal Murukku",
    category: "snacks",
    price: 95,
    originalPrice: 110,
    discount: 13,
    weight: "200g",
    image: "/assets/category_snacks.svg",
    description: "Smooth, crisp rings made with rice flour and black gram. Traditional and light savory flavor.",
    ingredients: "Rice Flour, Urad Dal Flour, Butter, Sesame Seeds, Salt, Asafoetida, Coconut Oil.",
    rating: 4.8,
    reviewsCount: 121,
    bestSeller: false,
    featured: false
  },
  {
    id: "snk-05",
    name: "Crispy Seedai (Salt)",
    category: "snacks",
    price: 85,
    originalPrice: 95,
    discount: 10,
    weight: "200g",
    image: "/assets/category_snacks.svg",
    description: "Crunchy marble-sized balls made from roasted rice flour. Heavily flavored with butter and sesame.",
    ingredients: "Rice Flour, Roasted Urad Dal Flour, Butter, Grated Coconut, Sesame Seeds, Salt, Asafoetida.",
    rating: 4.5,
    reviewsCount: 78,
    bestSeller: false,
    featured: false
  },
  {
    id: "snk-06",
    name: "Spicy Banana Chips (Nendran)",
    category: "snacks",
    price: 120,
    originalPrice: 140,
    discount: 14,
    weight: "200g",
    image: "/assets/category_snacks.svg",
    description: "Thick cut banana chips fried in 100% pure coconut oil, seasoned with local black pepper and salt.",
    ingredients: "Nendran Bananas, Coconut Oil, Salt, Black Pepper Powder, Turmeric.",
    rating: 4.9,
    reviewsCount: 162,
    bestSeller: true,
    featured: false
  },

  // Millet Products
  {
    id: "mlt-01",
    name: "Sprouted Ragi & Jaggery Laddu",
    category: "millets",
    price: 120,
    originalPrice: 140,
    discount: 14,
    weight: "6 pcs (200g)",
    image: "/assets/category_millets.svg",
    description: "Nutritious and delicious energy balls made of sprouted finger millet (Ragi), sesame seeds, palm jaggery, and ghee.",
    ingredients: "Sprouted Ragi Flour, Palm Jaggery, Sesame Seeds, Cashews, Pure Ghee, Cardamom.",
    rating: 4.8,
    reviewsCount: 108,
    bestSeller: true,
    featured: true
  },
  {
    id: "mlt-02",
    name: "Kambu (Pearl Millet) Murukku",
    category: "millets",
    price: 105,
    originalPrice: 120,
    discount: 12,
    weight: "200g",
    image: "/assets/category_millets.svg",
    description: "Healthy and crunchy murukku made from iron-rich Pearl Millet (Kambu) flour. A guilt-free snacking choice.",
    ingredients: "Pearl Millet (Kambu) Flour, Rice Flour, Butter, Sesame Seeds, Salt, Vegetable Oil.",
    rating: 4.5,
    reviewsCount: 72,
    bestSeller: false,
    featured: false
  },
  {
    id: "mlt-03",
    name: "Thinai (Foxtail) Payasam Mix",
    category: "millets",
    price: 95,
    originalPrice: 110,
    discount: 13,
    weight: "250g",
    image: "/assets/category_millets.svg",
    description: "Ready-to-cook healthy payasam mix containing foxtail millet grains, jaggery powder, cardamoms, and dry fruits.",
    ingredients: "Foxtail Millet, Jaggery Powder, Cashew Nuts, Raisins, Cardamom, Saffron.",
    rating: 4.6,
    reviewsCount: 65,
    bestSeller: false,
    featured: false
  },
  {
    id: "mlt-04",
    name: "Varagu (Kodo Millet) Pakoda",
    category: "millets",
    price: 100,
    originalPrice: 115,
    discount: 13,
    weight: "200g",
    image: "/assets/category_millets.svg",
    description: "Ribbon pakoda made from Varagu flour, low glycemic index and rich in dietary fibers. Crunch with health.",
    ingredients: "Kodo Millet (Varagu) Flour, Gram Flour, Butter, Omam, Red Chilli, Salt, Oil.",
    rating: 4.7,
    reviewsCount: 54,
    bestSeller: false,
    featured: false
  },
  {
    id: "mlt-05",
    name: "Sprouted Millet Health Mix",
    category: "millets",
    price: 240,
    originalPrice: 275,
    discount: 12,
    weight: "500g",
    image: "/assets/category_millets.svg",
    description: "Sathu Maavu health mix made from 18 sprouted cereals, millets, and dry fruits. Highly nutritional meal replacement.",
    ingredients: "Sprouted Ragi, Kambu, Cholam, Thinai, Samai, Wheat, Barley, Fried Gram, Almonds, Cashews, Cardamom.",
    rating: 4.9,
    reviewsCount: 231,
    bestSeller: true,
    featured: false
  },

  // Pickles
  {
    id: "pkl-01",
    name: "Madurai Citron (Narthangai) Sun-dried Pickle",
    category: "pickles",
    price: 130,
    originalPrice: 150,
    discount: 13,
    weight: "300g",
    image: "/assets/category_pickles.svg",
    description: "Authentic Grandma-style sun-dried citron pickle. Perfect match for soothing curd rice, heavily aids digestion.",
    ingredients: "Citron (Narthangai) pieces, Salt, Red Chilli Powder, Mustard Powder, Fenugreek Powder, Gingelly Oil.",
    rating: 4.9,
    reviewsCount: 167,
    bestSeller: true,
    featured: true
  },
  {
    id: "pkl-02",
    name: "Spicy Avakkai Cut Mango Pickle",
    category: "pickles",
    price: 120,
    originalPrice: 140,
    discount: 14,
    weight: "300g",
    image: "/assets/category_pickles.svg",
    description: "Tangy raw mango cubes pickled with spicy red chillies, mustard powder, and aromatic gingelly (sesame) oil.",
    ingredients: "Raw Mango pieces, Sesame Oil, Red Chilli Powder, Mustard Powder, Salt, Fenugreek Seeds.",
    rating: 4.7,
    reviewsCount: 134,
    bestSeller: false,
    featured: false
  },
  {
    id: "pkl-03",
    name: "Traditional Poondu (Garlic) Pickle",
    category: "pickles",
    price: 140,
    originalPrice: 160,
    discount: 12,
    weight: "300g",
    image: "/assets/category_pickles.svg",
    description: "Peeled garlic cloves pickling in rich red chilli paste and local mustard sauce. Highly aromatic.",
    ingredients: "Peeled Garlic Cloves, Sesame Oil, Chilli Paste, Mustard Seeds, Tamarind Juice, Salt.",
    rating: 4.8,
    reviewsCount: 145,
    bestSeller: true,
    featured: false
  },
  {
    id: "pkl-04",
    name: "Tangy Lemon (Elumichai) Pickle",
    category: "pickles",
    price: 110,
    originalPrice: 130,
    discount: 15,
    weight: "300g",
    image: "/assets/category_pickles.svg",
    description: "Traditional brine-cured lemons spiced with chilli powder and fenugreek. Classic home side dish.",
    ingredients: "Cured Lemons, Chilli Powder, Salt, Fenugreek Powder, Asafoetida, Gingelly Oil.",
    rating: 4.6,
    reviewsCount: 99,
    bestSeller: false,
    featured: false
  },
  {
    id: "pkl-05",
    name: "Bitter Gourd (Pavakkai) Pickle",
    category: "pickles",
    price: 125,
    originalPrice: 145,
    discount: 13,
    weight: "300g",
    image: "/assets/category_pickles.svg",
    description: "Unique bitter-sweet pickle made of fried bitter gourd slices cured with tamarind and mild jaggery.",
    ingredients: "Bitter Gourd slices, Tamarind paste, Organic Jaggery, Chilli Powder, Salt, Mustard, Oil.",
    rating: 4.5,
    reviewsCount: 57,
    bestSeller: false,
    featured: false
  },

  // Powders
  {
    id: "pwd-01",
    name: "Madurai Spicy Gunpowder (Idli Podi)",
    category: "powders",
    price: 110,
    originalPrice: 125,
    discount: 12,
    weight: "200g",
    image: "/assets/category_powders.svg",
    description: "Coarse and spicy spice mix made of roasted lentils and red chillies. Mix with hot sesame oil to serve with soft Idlis and crispy Dosas.",
    ingredients: "Urad Dal, Chana Dal, Red Chillies, Sesame Seeds, Asafoetida, Salt, Curry Leaves.",
    rating: 4.9,
    reviewsCount: 289,
    bestSeller: true,
    featured: true
  },
  {
    id: "pwd-02",
    name: "Traditional Garlic Paruppu Podi",
    category: "powders",
    price: 100,
    originalPrice: 115,
    discount: 13,
    weight: "200g",
    image: "/assets/category_powders.svg",
    description: "Roasted gram dal powder blended with dry red chillies, garlic cloves, and pepper. Serve mixed with hot rice and a spoonful of ghee.",
    ingredients: "Roasted Gram Dal, Garlic, Dry Red Chilli, Cumin, Pepper, Salt, Curry Leaves.",
    rating: 4.8,
    reviewsCount: 198,
    bestSeller: true,
    featured: false
  },
  {
    id: "pwd-03",
    name: "Curry Leaves (Karuveppilai) Rice Podi",
    category: "powders",
    price: 115,
    originalPrice: 130,
    discount: 11,
    weight: "200g",
    image: "/assets/category_powders.svg",
    description: "Dehydrated curry leaves roasted with black gram, red chillies, and pepper. Incredibly healthy for hair and digestion.",
    ingredients: "Fresh Curry Leaves, Urad Dal, Chana Dal, Pepper, Red Chillies, Salt, Asafoetida.",
    rating: 4.7,
    reviewsCount: 114,
    bestSeller: false,
    featured: false
  },
  {
    id: "pwd-04",
    name: "Premium Rasam Powder (Madurai)",
    category: "powders",
    price: 85,
    originalPrice: 100,
    discount: 15,
    weight: "150g",
    image: "/assets/category_powders.svg",
    description: "Highly aromatic rasam powder blended with native black peppers, cumin, and coriander. Cure for cold and fatigue.",
    ingredients: "Coriander, Cumin, Black Pepper, Red Chilli, Turmeric, Toor Dal, Asafoetida.",
    rating: 4.9,
    reviewsCount: 156,
    bestSeller: true,
    featured: false
  },
  {
    id: "pwd-05",
    name: "Traditional Sambar Powder",
    category: "powders",
    price: 90,
    originalPrice: 105,
    discount: 14,
    weight: "150g",
    image: "/assets/category_powders.svg",
    description: "Traditional spice mix for authentic South Indian Sambar. Ground in stone mills to preserve natural oils.",
    ingredients: "Coriander Seeds, Red Chilli, Toor Dal, Chana Dal, Cumin, Fenugreek, Pepper, Turmeric.",
    rating: 4.8,
    reviewsCount: 134,
    bestSeller: false,
    featured: false
  },

  // Vadagam
  {
    id: "vdg-01",
    name: "Hand-pressed Rice Elai Vadam",
    category: "vadagam",
    price: 85,
    originalPrice: 95,
    discount: 10,
    weight: "150g",
    image: "/assets/category_vadagam.svg",
    description: "Thin rice batter discs spiced with green chillies and cumin, steamed on leaves and sun-dried. Expands into beautiful light crisps when fried.",
    ingredients: "Rice Batter, Green Chillies, Cumin Seeds, Lemon Juice, Sago, Salt.",
    rating: 4.8,
    reviewsCount: 110,
    bestSeller: true,
    featured: false
  },
  {
    id: "vdg-02",
    name: "Traditional Thalippu Vengaya Vadagam",
    category: "vadagam",
    price: 120,
    originalPrice: 135,
    discount: 11,
    weight: "150g",
    image: "/assets/category_vadagam.svg",
    description: "Authentic sun-dried seasoning balls made of small shallots, garlic, mustard seeds, curry leaves, and spices. Crucial for tempering Sambar, Kulambu, and rasam.",
    ingredients: "Small Onions (Shallots), Garlic, Mustard, Cumin, Fenugreek, Turmeric, Curry Leaves, Castor Oil.",
    rating: 4.9,
    reviewsCount: 152,
    bestSeller: true,
    featured: true
  },
  {
    id: "vdg-03",
    name: "Crispy Sago (Javvarisi) Vadam",
    category: "vadagam",
    price: 90,
    originalPrice: 100,
    discount: 10,
    weight: "150g",
    image: "/assets/category_vadagam.svg",
    description: "Crunchy sun-dried discs made from pearl sago batter. Tastes absolutely delightful with sambar and rice.",
    ingredients: "Pearl Sago, Green Chillies, Cumin Seeds, Salt, Lemon Juice.",
    rating: 4.7,
    reviewsCount: 89,
    bestSeller: false,
    featured: false
  },
  {
    id: "vdg-04",
    name: "Sun-dried Killu Vadam (Onion)",
    category: "vadagam",
    price: 95,
    originalPrice: 110,
    discount: 13,
    weight: "150g",
    image: "/assets/category_vadagam.svg",
    description: "Hand-pinched (killu) rice flour vadams dried with small onion pieces, curry leaves, and cumin.",
    ingredients: "Rice Flour, Onions, Green Chillies, Cumin, Curry Leaves, Salt.",
    rating: 4.6,
    reviewsCount: 71,
    bestSeller: false,
    featured: false
  },
  {
    id: "vdg-05",
    name: "Spicy Tomato Rice Vadam",
    category: "vadagam",
    price: 95,
    originalPrice: 110,
    discount: 13,
    weight: "150g",
    image: "/assets/category_vadagam.svg",
    description: "Sun-dried rice crisps flavored with fresh tangy tomatoes, chillies, and green spices.",
    ingredients: "Rice, Fresh Tomatoes, Green Chillies, Cumin, Lemon, Salt.",
    rating: 4.7,
    reviewsCount: 64,
    bestSeller: false,
    featured: false
  },

  // Combos
  {
    id: "cmb-01",
    name: "Madurai Classic Snack Feast Combo",
    category: "combos",
    price: 450,
    originalPrice: 520,
    discount: 13,
    weight: "4-in-1 Pack",
    image: "/assets/category_combos.svg",
    description: "Bring the authentic taste of Madurai home. Contains 1 pack Pepper Appalam, 1 pack Butter Kai Murukku, 1 pack Gunpowder (Idli Podi), and 1 pack Tirunelveli Halwa.",
    ingredients: "Combination Pack - Refer to individual items.",
    rating: 4.9,
    reviewsCount: 98,
    bestSeller: true,
    featured: true
  },
  {
    id: "cmb-02",
    name: "Grand Festive Sweets & Savory Box",
    category: "combos",
    price: 580,
    originalPrice: 680,
    discount: 14,
    weight: "4-in-1 Premium Box",
    image: "/assets/category_combos.svg",
    description: "Celebrate South Indian festivals with this curated bundle. Features Pure Ghee Mysore Pak, Tirunelveli Halwa, Special Mixture, and Ribbon Pakoda.",
    ingredients: "Combination Pack - Refer to individual items.",
    rating: 4.8,
    reviewsCount: 65,
    bestSeller: false,
    featured: true
  },
  {
    id: "cmb-03",
    name: "Grandma's Pickle & Podi Package",
    category: "combos",
    price: 310,
    originalPrice: 360,
    discount: 13,
    weight: "3-in-1 Combo",
    image: "/assets/category_combos.svg",
    description: "A combination of grandmother's kitchen staples. Includes Citron Sun-dried Pickle, Spicy Gunpowder (Idli Podi), and Garlic Paruppu Podi.",
    ingredients: "Combination Pack - Refer to individual items.",
    rating: 4.9,
    reviewsCount: 112,
    bestSeller: true,
    featured: false
  },
  {
    id: "cmb-04",
    name: "Millet Health & Wellness Basket",
    category: "combos",
    price: 410,
    originalPrice: 480,
    discount: 14,
    weight: "3-in-1 Healthy Pack",
    image: "/assets/category_combos.svg",
    description: "Ultimate millet energy bundle. Features Sprouted Ragi Laddus, Kambu Murukku, and Sprouted Health Mix (500g).",
    ingredients: "Combination Pack - Refer to individual items.",
    rating: 4.8,
    reviewsCount: 83,
    bestSeller: false,
    featured: false
  },

  // Offers
  {
    id: "off-01",
    name: "Millet Energy Boost Combo (Buy 2 Get 1)",
    category: "offers",
    price: 240,
    originalPrice: 360,
    discount: 33,
    weight: "3 Packs",
    image: "/assets/category_offers.svg",
    description: "Super saver health offer. Purchase 2 packs of Sprouted Ragi Laddus and get 1 pack of Kambu Murukku absolutely FREE!",
    ingredients: "Combination Offer - Sprouted Ragi, Jaggery, Kambu flour, Ghee.",
    rating: 4.7,
    reviewsCount: 112,
    bestSeller: false,
    featured: true
  },
  {
    id: "off-02",
    name: "Ultimate Appalam Double Pack",
    category: "offers",
    price: 100,
    originalPrice: 135,
    discount: 25,
    weight: "2 x 200g Packs",
    image: "/assets/category_offers.svg",
    description: "Can't choose? Get both! One pack of Vinoth Special Pepper Appalam and one pack of Garlic Appalam at an unbeatable offer price.",
    ingredients: "Pepper Appalam + Garlic Appalam package.",
    rating: 4.9,
    reviewsCount: 201,
    bestSeller: true,
    featured: true
  },
  {
    id: "off-03",
    name: "Spicy Podi Dual Pack (Save 20%)",
    category: "offers",
    price: 190,
    originalPrice: 240,
    discount: 20,
    weight: "2 x 200g Packs",
    image: "/assets/category_offers.svg",
    description: "Get our best-selling Madurai Gunpowder (Idli Podi) and Garlic Paruppu Podi together in a discounted package.",
    ingredients: "Gunpowder + Garlic Podi package.",
    rating: 4.8,
    reviewsCount: 174,
    bestSeller: false,
    featured: false
  },
  {
    id: "off-04",
    name: "Mega Sweets Platter Discount",
    category: "offers",
    price: 310,
    originalPrice: 380,
    discount: 18,
    weight: "2 x 250g Packs",
    image: "/assets/category_offers.svg",
    description: "Delectable sweet platter package. Features our signature Ghee Mysore Pak and Tirunelveli Halwa for your celebrations.",
    ingredients: "Mysore Pak + Tirunelveli Halwa.",
    rating: 4.9,
    reviewsCount: 141,
    bestSeller: true,
    featured: false
  }
];

export const ORDERS: Order[] = [];

// ==========================================
// MYSQL DATABASE HELPER FUNCTIONS
// ==========================================

import { pool } from './db.js';

export async function dbGetCategories(): Promise<any[]> {
  const [rows] = await pool.query('SELECT * FROM categories');
  return rows as any[];
}

export async function dbGetProducts(category?: string, search?: string): Promise<Product[]> {
  let query = 'SELECT * FROM products WHERE 1=1';
  const params: any[] = [];
  
  if (category && category !== 'all') {
    query += ' AND category = ?';
    params.push(category);
  }
  
  if (search) {
    const q = `%${search.toLowerCase().trim()}%`;
    query += ' AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(ingredients) LIKE ?)';
    params.push(q, q, q);
  }
  
  const [rows]: any = await pool.query(query, params);
  return rows.map((row: any) => ({
    id: row.id,
    name: row.name,
    category: row.category,
    price: Number(row.price),
    originalPrice: Number(row.original_price),
    discount: row.discount,
    weight: row.weight,
    image: row.image,
    description: row.description,
    ingredients: row.ingredients,
    rating: Number(row.rating),
    reviewsCount: row.reviews_count,
    bestSeller: !!row.best_seller,
    featured: !!row.featured
  })) as Product[];
}

export async function dbGetProductById(id: string): Promise<Product | null> {
  const [rows]: any = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
  if (!rows.length) return null;
  const row = rows[0];
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: Number(row.price),
    originalPrice: Number(row.original_price),
    discount: row.discount,
    weight: row.weight,
    image: row.image,
    description: row.description,
    ingredients: row.ingredients,
    rating: Number(row.rating),
    reviewsCount: row.reviews_count,
    bestSeller: !!row.best_seller,
    featured: !!row.featured
  } as Product;
}

export async function dbCreateOrder(order: any, items: any[]): Promise<void> {
  // 1. Insert order
  await pool.query(
    `INSERT INTO orders (id, user_id, customer_name, email, phone, address, city, state, zip, subtotal, discount_applied, shipping_charge, total, payment_method, status) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      order.id,
      order.userId || null,
      order.customerName,
      order.email,
      order.phone,
      order.address,
      order.city,
      order.state,
      order.zip,
      order.subtotal,
      order.discountApplied,
      order.shippingCharge,
      order.total,
      order.paymentMethod,
      order.status || 'Order Placed'
    ]
  );
  
  // 2. Insert items
  for (const item of items) {
    await pool.query(
      `INSERT INTO order_items (order_id, product_id, name, quantity, price, selected_weight) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        order.id,
        item.productId,
        item.name,
        item.quantity,
        item.price,
        item.selectedWeight
      ]
    );
  }
  
  // 3. Insert initial tracking step
  await pool.query(
    `INSERT INTO order_tracking_history (order_id, status, description) 
     VALUES (?, ?, ?)`,
    [
      order.id,
      'Order Placed',
      'Your order has been placed successfully. Vanakkam & Nandri!'
    ]
  );
}

export async function dbGetOrderById(id: string): Promise<any | null> {
  const [orderRows]: any = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
  if (!orderRows.length) return null;
  
  const order = orderRows[0];
  
  const [itemRows]: any = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [id]);
  const [trackingRows]: any = await pool.query(
    'SELECT * FROM order_tracking_history WHERE order_id = ? ORDER BY created_at ASC', 
    [id]
  );
  
  return {
    id: order.id,
    userId: order.user_id,
    customerName: order.customer_name,
    email: order.email,
    phone: order.phone,
    address: order.address,
    city: order.city,
    state: order.state,
    zip: order.zip,
    subtotal: Number(order.subtotal),
    discountApplied: Number(order.discount_applied),
    shippingCharge: Number(order.shipping_charge),
    total: Number(order.total),
    paymentMethod: order.payment_method,
    status: order.status,
    deliveryPerson: order.delivery_person,
    createdAt: order.created_at,
    items: itemRows.map((it: any) => ({
      productId: it.product_id,
      name: it.name,
      quantity: it.quantity,
      price: Number(it.price),
      selectedWeight: Number(it.selected_weight)
    })),
    trackingHistory: trackingRows.map((tr: any) => ({
      id: tr.id,
      status: tr.status,
      description: tr.description,
      createdAt: tr.created_at
    }))
  };
}

export async function dbGetCustomerOrders(email: string): Promise<any[]> {
  const [orderRows]: any = await pool.query('SELECT * FROM orders WHERE email = ? ORDER BY created_at DESC', [email]);
  
  const ordersWithItems = [];
  for (const order of orderRows) {
    const [itemRows]: any = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    ordersWithItems.push({
      id: order.id,
      userId: order.user_id,
      customerName: order.customer_name,
      email: order.email,
      phone: order.phone,
      address: order.address,
      city: order.city,
      state: order.state,
      zip: order.zip,
      subtotal: Number(order.subtotal),
      discountApplied: Number(order.discount_applied),
      shippingCharge: Number(order.shipping_charge),
      total: Number(order.total),
      paymentMethod: order.payment_method,
      status: order.status,
      deliveryPerson: order.delivery_person,
      createdAt: order.created_at,
      items: itemRows.map((it: any) => ({
        productId: it.product_id,
        name: it.name,
        quantity: it.quantity,
        price: Number(it.price),
        selectedWeight: Number(it.selected_weight)
      }))
    });
  }
  return ordersWithItems;
}
