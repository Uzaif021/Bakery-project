// 9 canonical categories (seed data). Not persisted until initializeLocalData runs.
const CREATED = '2026-11-01T09:00:00.000Z';

export const seedCategories = [
  {
    id: 'cat-birthday-cakes',
    name: 'Birthday Cakes',
    slug: 'birthday-cakes',
    description: 'Festive layered cakes baked fresh for birthdays and every milestone celebration.',
    createdAt: CREATED,
    updatedAt: CREATED,
  },
  {
    id: 'cat-wedding-cakes',
    name: 'Wedding Cakes',
    slug: 'wedding-cakes',
    description: 'Elegant tiered cakes crafted for weddings and grand celebrations.',
    createdAt: CREATED,
    updatedAt: CREATED,
  },
  {
    id: 'cat-chocolate-cakes',
    name: 'Chocolate Cakes',
    slug: 'chocolate-cakes',
    description: 'Rich, indulgent chocolate cakes for true cocoa lovers.',
    createdAt: CREATED,
    updatedAt: CREATED,
  },
  {
    id: 'cat-cupcakes',
    name: 'Cupcakes',
    slug: 'cupcakes',
    description: 'Soft, bite-sized cakes topped with swirled frosting.',
    createdAt: CREATED,
    updatedAt: CREATED,
  },
  {
    id: 'cat-cookies',
    name: 'Cookies',
    slug: 'cookies',
    description: 'Crisp and chewy cookies baked in small fresh batches every day.',
    createdAt: CREATED,
    updatedAt: CREATED,
  },
  {
    id: 'cat-donuts',
    name: 'Donuts',
    slug: 'donuts',
    description: 'Pillowy fried donuts glazed and decorated by hand.',
    createdAt: CREATED,
    updatedAt: CREATED,
  },
  {
    id: 'cat-fresh-bread',
    name: 'Fresh Bread',
    slug: 'fresh-bread',
    description: 'Daily-baked loaves and artisan breads with a golden crust.',
    createdAt: CREATED,
    updatedAt: CREATED,
  },
  {
    id: 'cat-pastries',
    name: 'Pastries',
    slug: 'pastries',
    description: 'Flaky savoury and sweet pastries straight from the oven.',
    createdAt: CREATED,
    updatedAt: CREATED,
  },
  {
    id: 'cat-desserts',
    name: 'Desserts',
    slug: 'desserts',
    description: 'Decadent mousse, brownies and cheesecakes to end any meal sweetly.',
    createdAt: CREATED,
    updatedAt: CREATED,
  },
];

export default seedCategories;
