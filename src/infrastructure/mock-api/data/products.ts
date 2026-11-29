import type { Badge, CategoryId } from '@/domain/models'
import { aed, type Fils } from '@/domain/money'

/**
 * Seed catalogue for the mock API: 50 products, fictional brands, Dubai
 * prices (AED, VAT-inclusive). Stock levels are the starting inventory;
 * the mock server tracks changes from here.
 */
export interface ProductSeed {
  id: string
  sku: string
  name: string
  brand: string
  description: string
  categoryId: CategoryId
  /** File in public/images/products, without extension. */
  imageKey: string
  imageAlt: string
  unit: string
  price: Fils
  mrp: Fils
  stock: number
  badges: Badge[]
}

type Row = [
  id: string,
  name: string,
  brand: string,
  description: string,
  imageKey: string,
  imageAlt: string,
  unit: string,
  price: number,
  mrp: number,
  stock: number,
  badges?: Badge[],
]

const catalogue: Record<CategoryId, { code: string; rows: Row[] }> = {
  fruits: {
    code: 'FRU',
    rows: [
      ['fru-banana', 'Robusta Bananas', 'FreshCart Farms', 'Sweet, creamy bananas from Ecuador. Roughly 7–8 per kilo, picked just ripe.', 'bananas', 'A single ripe yellow banana', '1 kg', 6.95, 7.5, 120, ['bestseller']],
      ['fru-apple-gala', 'Royal Gala Apples', 'Orchard Ridge', 'Crisp and honey-sweet New Zealand apples, great for lunchboxes.', 'apples', 'A shiny red apple', '1 kg', 9.5, 11, 80],
      ['fru-avocado-hass', 'Hass Avocados', 'FreshCart Farms', 'Kenyan Hass avocados. Ripen at room temperature in 2–3 days.', 'avocado', 'A pile of halved and whole green avocados', '2 pcs', 12.95, 14.95, 4],
      ['fru-strawberry', 'Strawberries', 'Greenhaven Farms', 'Juicy local strawberries grown in Al Ain greenhouses.', 'strawberries', 'A single red strawberry', '250 g', 14.5, 16, 0, ['local']],
      ['fru-orange-valencia', 'Valencia Oranges', 'Sunorchard', 'Thin-skinned Egyptian oranges, perfect for fresh juice.', 'oranges', 'A whole orange with a leafy stem', '1 kg', 7.25, 7.25, 95],
      ['fru-grapes-black', 'Black Seedless Grapes', 'Orchard Ridge', 'Plump, seedless grapes with a deep, sweet flavour.', 'grapes', 'A large bunch of dark purple grapes', '500 g', 11.95, 13.5, 40],
      ['fru-dates-medjool', 'Medjool Dates', 'Oasis Palm', 'Soft, caramel-rich Medjool dates from Liwa farms.', 'dates', 'Four Medjool dates on a white cloth', '500 g', 34, 39, 60, ['local', 'bestseller']],
    ],
  },
  vegetables: {
    code: 'VEG',
    rows: [
      ['veg-tomato-vine', 'Tomatoes on the Vine', 'Greenhaven Farms', 'Locally grown vine tomatoes, ripened on the plant for full flavour.', 'tomatoes', 'Ripe red tomatoes still on the vine', '500 g', 5.75, 6.5, 150, ['local']],
      ['veg-cucumber-mini', 'Mini Cucumbers', 'Greenhaven Farms', 'Crunchy, thin-skinned cucumbers. No need to peel.', 'cucumbers', 'Two mini cucumbers', '500 g', 4.5, 4.5, 110, ['local']],
      ['veg-onion-red', 'Red Onions', 'FreshCart Farms', 'Mild, sweet red onions for salads, salsas and cooking.', 'onions', 'A red onion on a wooden board', '1 kg', 3.95, 4.5, 200],
      ['veg-potato', 'White Potatoes', 'FreshCart Farms', 'All-rounder potatoes for roasting, mashing and frying.', 'potatoes', 'A pile of washed potatoes', '2 kg', 7.5, 8.95, 90, ['value-pack']],
      ['veg-spinach-baby', 'Organic Baby Spinach', 'Greenhaven Farms', 'Tender, washed baby spinach leaves, ready to eat.', 'spinach', 'Fresh green baby spinach leaves', '150 g', 8.25, 8.25, 3, ['organic']],
      ['veg-carrot', 'Carrots', 'FreshCart Farms', 'Sweet, crunchy carrots for snacking, juicing and cooking.', 'carrots', 'A bunch of orange carrots with green tops', '1 kg', 4.25, 4.95, 130],
      ['veg-pepper-mixed', 'Mixed Bell Peppers', 'Greenhaven Farms', 'One red, one yellow and one orange pepper.', 'peppers', 'Rows of yellow, orange and red bell peppers', '3 pcs', 9.95, 11.5, 45],
    ],
  },
  'dairy-eggs': {
    code: 'DAI',
    rows: [
      ['dai-milk-full-fat', 'Fresh Full Fat Milk', 'Dune Dairy', 'Fresh UAE cow’s milk, pasteurised and never powdered.', 'milk', 'A glass bottle of milk next to a glass of milk', '2 L', 11.5, 11.5, 150, ['local', 'bestseller']],
      ['dai-laban', 'Fresh Laban', 'Dune Dairy', 'Traditional cultured buttermilk. Lightly salted and refreshing.', 'laban', 'A glass of laban on a wooden table', '1 L', 5.25, 5.25, 70, ['local']],
      ['dai-yogurt-greek', 'Greek Yogurt', 'Olympus Creamery', 'Thick, strained yogurt with 10% protein.', 'yogurt', 'A bowl of thick white yogurt with mint', '500 g', 13.95, 15.5, 35],
      ['dai-eggs-free-range', 'Free-Range Brown Eggs', 'Sunny Coop', 'Large brown eggs from free-range hens.', 'eggs', 'Brown eggs in a cardboard tray', '15 pcs', 18.75, 21, 60, ['bestseller']],
      ['dai-cheddar-mature', 'Mature Cheddar', 'Highland Creamery', 'Aged 12 months for a rich, nutty bite.', 'cheddar', 'Slices of cheese on a wooden board', '200 g', 15.5, 17.25, 25],
      ['dai-butter-unsalted', 'Unsalted Butter', 'Dune Dairy', 'Creamy butter made from fresh cream. Ideal for baking.', 'butter', 'A block of butter on a white dish', '200 g', 12.25, 12.25, 40],
      ['dai-halloumi', 'Halloumi Cheese', 'Olympus Creamery', 'Squeaky Cypriot-style cheese that grills without melting.', 'halloumi', 'Blocks of white halloumi on a plate', '250 g', 16.95, 18.5, 30],
    ],
  },
  bakery: {
    code: 'BAK',
    rows: [
      ['bak-khubz', 'Arabic Bread (Khubz)', 'Saffron & Stone Bakery', 'Soft, freshly baked flatbread. Baked every morning.', 'khubz', 'A stack of freshly baked flatbreads', '6 pcs', 3, 3, 200, ['local', 'bestseller']],
      ['bak-sourdough', 'Sourdough Loaf', 'Saffron & Stone Bakery', 'Slow-fermented for 24 hours with a crackly crust.', 'sourdough', 'A rustic sourdough loaf', '500 g', 16, 16, 12, ['new']],
      ['bak-croissant', 'Butter Croissants', 'Saffron & Stone Bakery', 'Flaky, all-butter croissants. Best warmed for 3 minutes.', 'croissants', 'A golden butter croissant', '4 pcs', 13.5, 15, 20],
      ['bak-wholewheat', 'Wholewheat Sliced Bread', 'Golden Crust', 'High-fibre wholewheat sandwich loaf.', 'wholewheat', 'Slices of wholewheat bread', '600 g', 7.25, 8, 50],
      ['bak-muffin-blueberry', 'Blueberry Muffins', 'Golden Crust', 'Bursting with whole blueberries and a crumble top.', 'muffins', 'Two blueberry muffins with fresh blueberries', '4 pcs', 14.95, 14.95, 0],
    ],
  },
  snacks: {
    code: 'SNK',
    rows: [
      ['snk-chips-sea-salt', 'Sea Salt Kettle Chips', 'Crunchwell', 'Thick-cut, slow-cooked potato chips with sea salt.', 'chips', 'A pile of crispy potato chips', '150 g', 8.5, 9.95, 80],
      ['snk-nuts-mixed', 'Roasted Mixed Nuts', 'Harvest Pantry', 'Almonds, cashews, walnuts and pistachios, lightly roasted.', 'nuts', 'A mix of nuts and dried cranberries', '400 g', 32.5, 37, 40, ['value-pack']],
      ['snk-chocolate-dark', '70% Dark Chocolate', 'Cacao Atelier', 'Single-origin Ecuadorian cacao. Dairy-free.', 'chocolate', 'Pieces of dark chocolate', '100 g', 11.75, 11.75, 55, ['vegan']],
      ['snk-hummus', 'Classic Hummus', 'Levant Kitchen', 'Smooth chickpea and tahini dip made fresh in Dubai.', 'hummus', 'A bowl of hummus with chickpeas and spices', '250 g', 9.25, 10.5, 45, ['vegan', 'local']],
      ['snk-granola-bars', 'Oat & Seed Granola Bars', 'Harvest Pantry', 'Chewy oat bars with pumpkin seeds and cranberries.', 'granola', 'Granola bars topped with seeds and cranberries', '6 × 35 g', 15.95, 18, 35, ['new']],
    ],
  },
  beverages: {
    code: 'BEV',
    rows: [
      ['bev-orange-juice', 'Fresh Orange Juice', 'Sunorchard', 'Not from concentrate, with no added sugar.', 'oj', 'A tall glass of orange juice', '1 L', 10.95, 12.5, 60],
      ['bev-water-mineral', 'Natural Mineral Water', 'Pure Spring', 'Low-sodium mineral water from the Hajar mountains.', 'water', 'A clear plastic water bottle', '6 × 1.5 L', 9.5, 11, 150, ['value-pack', 'local']],
      ['bev-coffee-ground', 'Ground Arabica Coffee', 'Bean & Dune Roasters', 'Medium roast with notes of cocoa and dates. Locally roasted.', 'coffee', 'Ground coffee and coffee beans on a spoon', '250 g', 36, 42, 25, ['local']],
      ['bev-tea-green', 'Green Tea', 'Gulf Leaf', 'Light, grassy Chinese green tea in pyramid bags.', 'greentea', 'A glass cup of green tea with fresh mint', '25 bags', 12.5, 12.5, 40],
      ['bev-sparkling-lemon', 'Sparkling Water, Lemon', 'Pure Spring', 'Lightly sparkling water with natural lemon. Zero sugar.', 'sparkling', 'Sparkling water with a lemon slice', '6 × 330 ml', 13.25, 15, 70],
      ['bev-coconut-water', 'Coconut Water', 'Tropic Grove', '100% coconut water from young Thai coconuts.', 'coconut', 'Green coconuts on a palm tree', '1 L', 14.75, 14.75, 2],
    ],
  },
  staples: {
    code: 'STP',
    rows: [
      ['stp-rice-basmati', 'Extra Long Basmati Rice', 'Harvest Pantry', 'Aged basmati that cooks up fluffy and fragrant.', 'rice', 'A spoonful of uncooked basmati rice', '5 kg', 42.5, 49.95, 45, ['bestseller', 'value-pack']],
      ['stp-olive-oil', 'Extra Virgin Olive Oil', 'Olivia Grove', 'Cold-pressed from Spanish Arbequina olives.', 'oliveoil', 'A glass bottle of olive oil', '1 L', 38.95, 45, 30],
      ['stp-pasta-penne', 'Penne Rigate', 'Casa Bella', 'Bronze-cut durum wheat pasta that holds sauce well.', 'pasta', 'Dry penne and other pasta shapes', '500 g', 5.5, 6.25, 100],
      ['stp-lentils-red', 'Red Lentils', 'Harvest Pantry', 'Quick-cooking split red lentils for dal and soups.', 'lentils', 'A pile of red lentils', '1 kg', 8.75, 8.75, 60, ['vegan']],
      ['stp-chickpeas', 'Dried Chickpeas', 'Harvest Pantry', 'Plump kabuli chickpeas. Soak overnight before cooking.', 'chickpeas', 'A pile of dried chickpeas', '1 kg', 9.25, 10, 55, ['vegan']],
      ['stp-flour-ap', 'All-Purpose Flour', 'Golden Crust', 'Fine wheat flour for breads, cakes and sauces.', 'flour', 'Flour being sifted onto a work surface', '2 kg', 7.95, 8.5, 70],
    ],
  },
  'personal-care': {
    code: 'PER',
    rows: [
      ['per-shampoo', 'Moisturising Shampoo', 'Petal & Pine', 'Sulphate-free shampoo with argan oil for dry hair.', 'shampoo', 'A pump bottle of shampoo', '400 ml', 24.5, 29, 30],
      ['per-toothpaste', 'Fresh Mint Toothpaste', 'Mintwell', 'Fluoride toothpaste for cavity protection and fresh breath.', 'toothpaste', 'Toothpaste on a toothbrush', '100 ml', 9.75, 11.5, 50],
      ['per-hand-wash', 'Aloe Hand Wash', 'Petal & Pine', 'Gentle, soap-free hand wash with aloe vera.', 'handwash', 'Hands being washed with soap', '500 ml', 11.25, 11.25, 45],
      ['per-body-lotion', 'Daily Body Lotion', 'Petal & Pine', 'Light, fast-absorbing lotion with shea butter.', 'lotion', 'A tube of body lotion', '250 ml', 21.95, 24.95, 20, ['new']],
    ],
  },
  household: {
    code: 'HOU',
    rows: [
      ['hou-dish-liquid', 'Lemon Dishwashing Liquid', 'Brightnest', 'Concentrated formula that cuts through grease.', 'dishsoap', 'A pump bottle by a kitchen sink', '750 ml', 8.95, 10.5, 65],
      ['hou-laundry-powder', 'Laundry Powder', 'Brightnest', 'Low-foam powder for front- and top-loading machines.', 'detergent', 'A scoop of laundry powder', '3 kg', 34.5, 39.95, 25, ['value-pack']],
      ['hou-paper-towels', 'Kitchen Paper Towels', 'Brightnest', 'Extra-absorbent two-ply kitchen rolls.', 'papertowels', 'A sheet of textured white paper towel', '4 rolls', 12.75, 14.5, 40],
    ],
  },
}

export const PRODUCT_SEEDS: readonly ProductSeed[] = Object.entries(catalogue).flatMap(([categoryId, { code, rows }]) =>
  rows.map(([id, name, brand, description, imageKey, imageAlt, unit, price, mrp, stock, badges = []], index) => ({
    id,
    sku: `FC-${code}-${String(index + 1).padStart(4, '0')}`,
    name,
    brand,
    description,
    categoryId: categoryId as CategoryId,
    imageKey,
    imageAlt,
    unit,
    price: aed(price),
    mrp: aed(mrp),
    stock,
    badges,
  })),
)
