import ProductCard from '@/components/ProductCard';
import Filters from '@/components/Filters';
import { dbConnect } from '@/lib/mongodb';
import Product from '@/models/Product';
import '@/models/Category'; // registers the Category schema — required for .populate('category')

export const dynamic = 'force-dynamic'; // never cache/statically render this page

// Blush pink palette (matches the product page)
const PRIMARY = '#F4C2C2';   // rules and soft fills
const ACCENT = '#C2185B';    // highlights
const PAPER = '#FFFFFF';     // page background
const INK = '#3D2932';       // main text
const GREY = '#7A6670';      // secondary text on white
const FONT_SERIF = "Georgia, 'Times New Roman', serif";

const SORT_MAP = {
  newest: { createdAt: -1 },
  priceLow: { basePrice: 1 },
  priceHigh: { basePrice: -1 },
  popular: { soldCount: -1 },
  rating: { rating: -1 },
};

async function getAllProducts(sort) {
  await dbConnect();

  const query = { isActive: true };
  const sortStage = SORT_MAP[sort] || SORT_MAP.newest;

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug type')
      .sort(sortStage)
      .lean(), // no skip/limit — fetch everything
    Product.countDocuments(query),
  ]);

  return {
    products: JSON.parse(JSON.stringify(products)), // strip Mongoose/ObjectId wrappers for the client
    total,
  };
}

export const metadata = {
  title: 'All Products | Mohith Trends',
};

export default async function ProductsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams; // Next.js 15: searchParams is a Promise

  const sort = resolvedSearchParams?.sort || 'newest';

  const { products, total } = await getAllProducts(sort);

  return (
    <section className="max-w-6xl mx-auto px-5 py-16" style={{ background: PAPER, color: INK }}>
      <div
        className="mb-8 pb-5 flex items-baseline justify-between flex-wrap gap-3"
        style={{ borderBottom: `1px solid ${PRIMARY}` }}
      >
        <h1
          className="text-3xl sm:text-4xl tracking-tight"
          style={{ fontFamily: FONT_SERIF, color: INK, fontWeight: 400 }}
        >
          All Products
        </h1>
        <span className="text-xs font-medium tracking-wide" style={{ color: ACCENT }}>
          {total} {total === 1 ? 'item' : 'items'}
        </span>
      </div>

      <Filters sort={sort} />

      {products.length === 0 ? (
        <p className="text-sm" style={{ color: GREY }}>
          Nothing here yet — check back soon.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-10 mt-6">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}