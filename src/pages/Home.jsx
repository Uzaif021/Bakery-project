import { useState } from 'react';
import Hero from '../components/home/Hero.jsx';
import CategorySection from '../components/home/CategorySection.jsx';
import BestSellers from '../components/home/BestSellers.jsx';
import PromoBanner from '../components/home/PromoBanner.jsx';
import AboutPreview from '../components/home/AboutPreview.jsx';
import WhyChooseUs from '../components/home/WhyChooseUs.jsx';
import FeaturedProducts from '../components/home/FeaturedProducts.jsx';
import Testimonials from '../components/home/Testimonials.jsx';
import Newsletter from '../components/home/Newsletter.jsx';
import QuickViewModal from '../components/products/QuickViewModal.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

export default function Home() {
  useDocumentTitle('Freshly Baked Happiness, Every Single Day');
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  return (
    <>
      {/* Required section order (FR-007): Hero → Shop by Category → Best Sellers → Promo →
          About preview → Why Choose Us → Featured Products → Testimonials → Newsletter */}
      <Hero />
      <CategorySection />
      <BestSellers onQuickView={setQuickViewProduct} />
      <PromoBanner />
      <AboutPreview />
      <WhyChooseUs />
      <FeaturedProducts onQuickView={setQuickViewProduct} />
      <Testimonials />
      <Newsletter />
      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </>
  );
}
