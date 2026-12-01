export const dynamic = 'force-dynamic';
import { dbConnect } from '@/lib/mongodb';
import Order from '@/models/Order';
import Settings from '@/models/Settings';
import { formatINR } from '@/lib/utils';
import PrintButton from '@/components/PrintButton';

// Rose / blush theme
const PRIMARY = '#F4C2C2';
const SECONDARY = '#FFF0F5';
const ACCENT = '#C2185B';
const PAPER = '#FFFFFF';
const INK = '#3D2932';
const INK_SOFT = '#8A6F7B';   // softened tint of INK for secondary text
const LINE = '#F4C2C2';       // hairlines between rows
const FONT_SERIF = "Georgia, 'Times New Roman', serif";

// Keeps colored blocks visible when the invoice is printed
const KEEP_COLORS = { WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' };

export default async function InvoicePage({ params }) {
  await dbConnect();
  const order = await Order.findById(params.orderId).lean();
  const settings = await Settings.findOne({ key: 'global' }).lean();

  if (!order) {
    return <div className="p-10 text-center text-sm" style={{ color: INK_SOFT }}>Invoice not found.</div>;
  }

  const storeName = settings?.storeName || 'Sri Dhandhni Boutique';

  return (
    <div className="max-w-2xl mx-auto p-8 sm:p-10" style={{ background: PAPER, color: INK }}>
      {/* Header */}
      <div style={{ borderTop: `4px solid ${ACCENT}`, ...KEEP_COLORS }}>
        <div style={{ borderTop: `1px solid ${PRIMARY}`, marginTop: 3, ...KEEP_COLORS }} />
      </div>

      <div className="flex justify-between items-start pt-6 pb-6 mb-6" style={{ borderBottom: `1px solid ${LINE}` }}>
        <div>
          <h1 className="text-[24px] leading-tight" style={{ fontFamily: FONT_SERIF, color: INK }}>
            {storeName}
          </h1>
          <p className="text-sm mt-1.5" style={{ color: INK_SOFT }}>{settings?.address || 'Tamil Nadu'}</p>
          <p className="text-sm" style={{ color: INK_SOFT }}>WhatsApp: +{settings?.whatsapp}</p>
        </div>
        <div className="text-right">
          <h2 className="text-[28px] leading-none" style={{ fontFamily: FONT_SERIF, color: ACCENT }}>Invoice</h2>
          <p className="text-sm mt-2 font-medium" style={{ color: INK }}>{order.orderNumber}</p>
          <p className="text-sm" style={{ color: INK_SOFT }}>{new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
        </div>
      </div>

      {/* Billing + payment */}
      <div className="grid grid-cols-2 gap-6 mb-8 text-sm">
        <div className="pl-3" style={{ borderLeft: `2px solid ${ACCENT}` }}>
          <p className="text-sm font-semibold mb-1.5" style={{ color: INK }}>Billed to</p>
          <p style={{ color: INK }}>{order.customer?.name}</p>
          <p style={{ color: INK_SOFT }}>{order.customer?.phone}</p>
          <p style={{ color: INK_SOFT }}>{order.shippingAddress?.line1}, {order.shippingAddress?.line2}</p>
          <p style={{ color: INK_SOFT }}>{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</p>
        </div>
        <div className="pl-3" style={{ borderLeft: `2px solid ${ACCENT}` }}>
          <p className="text-sm font-semibold mb-1.5" style={{ color: INK }}>Payment</p>
          <p style={{ color: INK_SOFT }}>Method: <span style={{ color: INK }}>{order.paymentMethod === 'razorpay' ? 'Online Payment' : 'Cash on Delivery'}</span></p>
          <p style={{ color: INK_SOFT }}>Status: <span style={{ color: INK }}>{order.paymentStatus}</span></p>
        </div>
      </div>

      {/* Items */}
      <table className="w-full text-sm border-collapse mb-8">
        <thead>
          <tr style={{ borderBottom: `2px solid ${ACCENT}`, background: SECONDARY, ...KEEP_COLORS }} className="text-left">
            <th className="py-2.5 pl-2 text-sm font-semibold" style={{ color: INK }}>Item</th>
            <th className="py-2.5 text-sm font-semibold" style={{ color: INK }}>Color/Size</th>
            <th className="py-2.5 text-right text-sm font-semibold" style={{ color: INK }}>Price</th>
            <th className="py-2.5 text-right text-sm font-semibold" style={{ color: INK }}>Qty</th>
            <th className="py-2.5 pr-2 text-right text-sm font-semibold" style={{ color: INK }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item, i) => (
            <tr key={i} style={{ borderBottom: `1px solid ${LINE}` }}>
              <td className="py-3 pl-2" style={{ color: INK }}>{item.name}</td>
              <td className="py-3" style={{ color: INK_SOFT }}>{item.color}/{item.size}</td>
              <td className="py-3 text-right" style={{ color: INK_SOFT }}>{formatINR(item.price)}</td>
              <td className="py-3 text-right" style={{ color: INK_SOFT }}>{item.qty}</td>
              <td className="py-3 pr-2 text-right font-medium" style={{ color: INK }}>{formatINR(item.price * item.qty)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end">
        <div className="w-64 text-sm">
          <div className="space-y-1.5 px-1">
            <div className="flex justify-between" style={{ color: INK_SOFT }}>
              <span>Subtotal</span><span style={{ color: INK }}>{formatINR(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between" style={{ color: ACCENT }}>
                <span>Discount {order.couponCode && `(${order.couponCode})`}</span>
                <span>-{formatINR(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between" style={{ color: INK_SOFT }}>
              <span>Shipping</span>
              <span style={{ color: INK }}>{order.shippingFee === 0 ? 'Free' : formatINR(order.shippingFee)}</span>
            </div>
          </div>

          <div
            className="flex justify-between items-center text-base mt-3 px-4 py-3"
            style={{ background: ACCENT, color: PAPER, fontFamily: FONT_SERIF, ...KEEP_COLORS }}
          >
            <span>Total</span><span className="text-lg">{formatINR(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-12 pt-5 text-center" style={{ borderTop: `1px solid ${PRIMARY}` }}>
        <p className="text-xs" style={{ color: INK_SOFT }}>
          Thank you for shopping with {storeName}
        </p>
      </div>

      <div className="mt-6 print:hidden">
        <PrintButton />
      </div>
    </div>
  );
}