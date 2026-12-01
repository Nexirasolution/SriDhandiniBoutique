'use client';

import { memo, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Heart, ShoppingBag, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatINR } from '@/lib/utils';
import { getVariantTotalStock } from '@/lib/stock';
import { useWishlist } from '@/components/WhishlistContext'; // adjust path as needed
import { useCart } from '@/components/CartContext';

// Theme palette
const PRIMARY = '#F4C2C2';
const SECONDARY = '#FFF0F5';
const ACCENT = '#C2185B';
const PAPER = '#FFFFFF';
const INK = '#3D2932';

// Derived neutrals (tints of the text color so they sit well with the pinks)
const INK_SOFT = '#8A6F7A';
const LINE = '#F4C2C2';
const DISABLED = '#CDB8BF';
const DISABLED_BG = '#F7E4E9';

const FONT_SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";

// Products with a sleeve or zip choice can't be added straight from the card,
// so those cards send the shopper to the product page instead.
const OPTION_FIELDS = ['sleeveOptions', 'zipOptions'];

const BTN_BASE =
  'inline-flex items-center justify-center gap-1.5 h-11 md:h-10 rounded-md text-[12px] sm:text-[13px] font-medium tracking-wide whitespace-nowrap transition-all active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C2C2] focus-visible:ring-offset-2';

const BTN_CART = `${BTN_BASE} w-11 shrink-0 md:w-auto md:flex-1 md:px-3 bg-white text-[#3D2932] border border-[#C2185B] hover:bg-[#FFF0F5]`;
const BTN_CART_ADDED = `${BTN_BASE} w-11 shrink-0 md:w-auto md:flex-1 md:px-3 bg-[#FFF0F5] text-[#C2185B] border border-[#C2185B]`;
const BTN_BUY = `${BTN_BASE} flex-1 px-3 bg-[#C2185B] text-[#FFF0F5] border border-[#C2185B] hover:bg-[#F4C2C2] hover:text-[#3D2932] hover:border-[#F4C2C2]`;
const BTN_FULL = `${BTN_BASE} w-full px-3 bg-[#C2185B] text-[#FFF0F5] border border-[#C2185B] hover:bg-[#F4C2C2] hover:text-[#3D2932] hover:border-[#F4C2C2]`;

// Static style objects: created once instead of on every render of every card
const ROOT_STYLE = { background: PAPER, fontFamily: FONT_SANS };
const IMG_WELL_STYLE = { background: SECONDARY };
const WISH_BTN_STYLE = { background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(2px)' };
const TITLE_STYLE = { color: INK, lineHeight: 1.375, minHeight: '2.75em' };
const BADGE_BASE = { padding: '5px 12px', borderRadius: '999px' };

function ProductCard({ product }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const variant = product.variants?.[0];
  const image = variant?.images?.[0] || '/placeholder.png';
  const price = product.basePrice || variant?.price || 0;
  const compareAt = variant?.compareAtPrice || 0;
  const discountPct = compareAt > price ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

  const sizes = variant?.sizes || [];
  const hasSizes = sizes.length > 0;

  const totalStock = getVariantTotalStock(variant);
  const outOfStock = totalStock <= 0;
  const lowStock = !outOfStock && totalStock <= 5;

  // If the product only comes in one size, pick it automatically.
  const [selectedSize, setSelectedSize] = useState(() =>
    sizes.length === 1 && sizes[0].stock > 0 ? sizes[0].size : ''
  );
  const [added, setAdded] = useState(false);
  const selectedStock = sizes.find((s) => s.size === selectedSize)?.stock ?? 0;

  // Brief "Added" confirmation on the cart button
  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(t);
  }, [added]);

  const needsProductPage = OPTION_FIELDS.some((k) => product[k]?.length > 0) || !hasSizes;

  const wishlistId = product.id ?? product._id ?? product.slug;
  const wishlisted = isWishlisted(wishlistId);
  const href = `/product/${product.slug}`;

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(wishlistId);
  };

  function buildItem() {
    return {
      productId: product._id ?? product.id,
      slug: product.slug,
      variantId: variant?._id,
      name: product.name,
      image,
      color: variant?.color || '-',
      colorHex: variant?.colorHex,
      size: selectedSize,
      price,
      stock: selectedStock,
      qty: 1,
    };
  }

  function requireSize() {
    if (!selectedSize) {
      toast.error('Please select a size');
      return false;
    }
    return true;
  }

  function handleAddToCart() {
    if (!requireSize()) return;
    addItem(buildItem());
    setAdded(true);
  }

  function handleBuyNow() {
    if (!requireSize()) return;
    addItem(buildItem());
    router.push('/checkout');
  }

  return (
    <div style={ROOT_STYLE}>
      {/* Image */}
      <div className="relative">
        {/* Link prefetches the product page when the card scrolls into view (production builds) */}
        <Link href={href} className="block" aria-label={product.name}>
          <div className="relative aspect-[3/4] overflow-hidden" style={IMG_WELL_STYLE}>
            <Image
              src={image}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              loading="lazy"
              decoding="async"
              className={`object-cover ${outOfStock ? 'grayscale opacity-70' : ''}`}
            />
          </div>
        </Link>

        {/* Status badge */}
        <div className="absolute top-3 left-3 pointer-events-none">
          {outOfStock ? (
            <span
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ ...BADGE_BASE, color: PAPER, background: INK_SOFT }}
            >
              Out of stock
            </span>
          ) : lowStock ? (
            <span
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ ...BADGE_BASE, color: SECONDARY, background: INK }}
            >
              {totalStock} left
            </span>
          ) : discountPct > 0 ? (
            <span
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ ...BADGE_BASE, color: SECONDARY, background: ACCENT }}
            >
              Sale
            </span>
          ) : null}
        </div>

        {/* Wishlist */}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={wishlisted}
          className="absolute top-3 right-3 flex items-center justify-center w-8 h-8 rounded-full transition-transform active:scale-90"
          style={WISH_BTN_STYLE}
        >
          <Heart
            className="w-4 h-4"
            strokeWidth={2}
            style={{ color: wishlisted ? ACCENT : INK }}
            fill={wishlisted ? ACCENT : 'none'}
          />
        </button>
      </div>

      {/* Title + price */}
      <Link href={href} className="block pt-3">
        <h3 className="text-[13px] sm:text-sm font-medium line-clamp-2" style={TITLE_STYLE}>
          {product.name}
        </h3>

        <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
          <span className="font-bold text-base sm:text-lg" style={{ color: INK }}>
            {formatINR(price)}
          </span>
          {compareAt > price && (
            <span className="text-xs sm:text-sm line-through font-light" style={{ color: INK_SOFT }}>
              {formatINR(compareAt)}
            </span>
          )}
          {discountPct > 0 && (
            <span className="text-xs font-semibold" style={{ color: ACCENT }}>
              {discountPct}% off
            </span>
          )}
        </div>
      </Link>

      {/* Size chips: only when the card can add straight to cart */}
      {!outOfStock && !needsProductPage && (
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Select size">
          {sizes.map((s) => {
            const soldOut = s.stock <= 0;
            const active = selectedSize === s.size;
            return (
              <button
                key={s.size}
                type="button"
                disabled={soldOut}
                onClick={() => setSelectedSize(s.size)}
                aria-pressed={active}
                className="min-w-[30px] h-7 px-2 text-[11px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C2C2]"
                style={{
                  borderRadius: '4px',
                  border: `1px solid ${active ? ACCENT : LINE}`,
                  background: active ? ACCENT : PAPER,
                  color: soldOut ? DISABLED : active ? SECONDARY : INK,
                  textDecoration: soldOut ? 'line-through' : 'none',
                  cursor: soldOut ? 'not-allowed' : 'pointer',
                }}
              >
                {s.size}
              </button>
            );
          })}
        </div>
      )}

      {/* Actions */}
      <div className="mt-3 flex items-stretch gap-2">
        {outOfStock ? (
          <button
            type="button"
            disabled
            className={`${BTN_BASE} w-full`}
            style={{ background: DISABLED_BG, color: INK_SOFT }}
          >
            Out of stock
          </button>
        ) : needsProductPage ? (
          <Link href={href} className={BTN_FULL}>
            Choose options
          </Link>
        ) : (
          <>
            <button
              type="button"
              onClick={handleAddToCart}
              className={added ? BTN_CART_ADDED : BTN_CART}
              aria-label="Add to cart"
              title="Add to cart"
            >
              {added ? <Check size={16} strokeWidth={2} /> : <ShoppingBag size={16} strokeWidth={1.5} />}
              <span className="hidden md:inline">{added ? 'Added' : 'Add to cart'}</span>
            </button>

            <button type="button" onClick={handleBuyNow} className={BTN_BUY}>
              Buy now
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// memo: cards don't re-render when the parent re-renders with unchanged props
export default memo(ProductCard);