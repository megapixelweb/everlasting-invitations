import React, { useState } from 'react';
import { ShieldCheck, Truck, CreditCard } from 'lucide-react';
import type { Guest, OrderSettings } from '../types';

interface CheckoutViewProps {
  guests: Guest[];
  order: OrderSettings;
  onOrderChange: (order: OrderSettings) => void;
  onOrderSubmit: () => void;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  guests,
  order,
  onOrderChange,
  onOrderSubmit,
}) => {
  // Mock billing/shipping form state
  const [shippingName, setShippingName] = useState('Sarah Jenkins');
  const [shippingAddress, setShippingAddress] = useState('456 Maple Terrace');
  const [shippingCity, setShippingCity] = useState('Portland');
  const [shippingState, setShippingState] = useState('OR');
  const [shippingZip, setShippingZip] = useState('97205');
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('456');

  const count = guests.length;

  const paperPrices = {
    'pearl-matte': { label: 'Pearl Matte', price: 2.20 },
    'linen-texture': { label: 'Linen Texture', price: 2.50 },
    'velvet-cotton': { label: 'Velvet Cotton', price: 2.80 },
    'gold-foil': { label: 'Gold Foil', price: 3.20 },
  };

  const envelopePrices = {
    plain: { label: 'Classic Solid White', price: 0.0 },
    'gold-glitter': { label: 'Brushed Gold Lining', price: 0.30 },
    'floral-print': { label: 'Watercolor Floral Lining', price: 0.40 },
  };

  const addressingPrices = {
    'ship-guest': { label: 'Direct Mail Addressing', price: 0.80 },
    'ship-couple': { label: 'Bundle Ship addressing', price: 0.0 },
  };

  const paperPrice = paperPrices[order.paper].price;
  const paperLabel = paperPrices[order.paper].label;

  const liningPrice = envelopePrices[order.envelope].price;
  const liningLabel = envelopePrices[order.envelope].label;

  const addressPrice = addressingPrices[order.addressing].price;

  // Invoice calculations
  const baseTotal = count * paperPrice;
  const liningTotal = count * liningPrice;
  const addressTotal = count * addressPrice;

  const subtotal = baseTotal + liningTotal + addressTotal;
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const handleOrderChange = (key: keyof OrderSettings, value: any) => {
    onOrderChange({
      ...order,
      [key]: value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onOrderSubmit();
  };

  return (
    <section id="checkout-view" className="view-panel active">
      <div className="checkout-layout">
        {/* Order Details */}
        <div className="checkout-details-panel">
          <div className="card checkout-summary-card">
            <h3>Configure Print Package</h3>

            <div className="form-group">
              <label htmlFor="paper-select">Paper Quality &amp; Texture</label>
              <select
                id="paper-select"
                className="form-input"
                value={order.paper}
                onChange={(e) => handleOrderChange('paper', e.target.value)}
              >
                <option value="pearl-matte">Shimmering Pearl Matte (Ultra Premium) - $2.20/card</option>
                <option value="linen-texture">Classic Textured Linen (Classic Elegance) - $2.50/card</option>
                <option value="velvet-cotton">Luxurious Velvet Cotton (Heavy Weight) - $2.80/card</option>
                <option value="gold-foil">Embossed Gold Foil Borders (Showstopper) - $3.20/card</option>
              </select>
              <span className="field-info">
                All options include premium white envelopes with custom addressing.
              </span>
            </div>

            <div className="form-group">
              <label htmlFor="envelope-style">Envelope Lining Style</label>
              <select
                id="envelope-style"
                className="form-input"
                value={order.envelope}
                onChange={(e) => handleOrderChange('envelope', e.target.value)}
              >
                <option value="plain">Classic Solid White (Included)</option>
                <option value="gold-glitter">Brushed Gold Lining (+$0.30/card)</option>
                <option value="floral-print">Watercolor Floral Lining (+$0.40/card)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="recipient-option">Addressing Service</label>
              <select
                id="recipient-option"
                className="form-input"
                value={order.addressing}
                onChange={(e) => handleOrderChange('addressing', e.target.value)}
              >
                <option value="ship-guest">
                  Direct Mail: We print envelopes &amp; ship directly to your guests (+$0.80/card)
                </option>
                <option value="ship-couple">
                  Bundle Ship: We ship all cards &amp; envelopes in a bulk bundle to you (Free)
                </option>
              </select>
            </div>
          </div>

          {/* Shipping Info Form */}
          <div className="card shipping-card">
            <h3>Billing &amp; Shipping Details</h3>
            <form id="checkout-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="shipping-name">Full Name</label>
                <input
                  type="text"
                  id="shipping-name"
                  className="form-input"
                  required
                  value={shippingName}
                  onChange={(e) => setShippingName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="shipping-address">Shipping Address</label>
                <input
                  type="text"
                  id="shipping-address"
                  className="form-input"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                />
              </div>
              <div className="form-row">
                <div className="form-group col-6">
                  <label htmlFor="shipping-city">City</label>
                  <input
                    type="text"
                    id="shipping-city"
                    className="form-input"
                    required
                    value={shippingCity}
                    onChange={(e) => setShippingCity(e.target.value)}
                  />
                </div>
                <div className="form-group col-3">
                  <label htmlFor="shipping-state">State</label>
                  <input
                    type="text"
                    id="shipping-state"
                    className="form-input"
                    required
                    value={shippingState}
                    onChange={(e) => setShippingState(e.target.value)}
                  />
                </div>
                <div className="form-group col-3">
                  <label htmlFor="shipping-zip">ZIP Code</label>
                  <input
                    type="text"
                    id="shipping-zip"
                    className="form-input"
                    required
                    value={shippingZip}
                    onChange={(e) => setShippingZip(e.target.value)}
                  />
                </div>
              </div>

              <div className="payment-mock-header">
                <h4>Mock Credit Card Details</h4>
              </div>

              <div className="form-group">
                <label htmlFor="card-num">Card Number</label>
                <input
                  type="text"
                  id="card-num"
                  className="form-input"
                  placeholder="4111 2222 3333 4444"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                />
              </div>
              <div className="form-row">
                <div className="form-group col-6">
                  <label htmlFor="card-expiry">Expiry Date</label>
                  <input
                    type="text"
                    id="card-expiry"
                    className="form-input"
                    placeholder="MM/YY"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                  />
                </div>
                <div className="form-group col-6">
                  <label htmlFor="card-cvv">CVV</label>
                  <input
                    type="text"
                    id="card-cvv"
                    className="form-input"
                    placeholder="123"
                    required
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-full btn-lg" id="submit-order-btn">
                <CreditCard size={18} />
                <span>Place Print &amp; Mail Order</span>
              </button>
            </form>
          </div>
        </div>

        {/* Invoice Sidebar */}
        <div className="checkout-invoice-panel">
          <div className="card invoice-card">
            <h3>Order Invoice Summary</h3>
            <div className="invoice-details">
              <div className="invoice-row">
                <span>Base Invitation Card</span>
                <span id="invoice-base-type">{paperLabel}</span>
              </div>
              <div className="invoice-row sub-row">
                <span id="invoice-unit-details">
                  {count} card{count === 1 ? '' : 's'} @ ${paperPrice.toFixed(2)} each
                </span>
                <span id="invoice-base-total">${baseTotal.toFixed(2)}</span>
              </div>

              <div className="invoice-row">
                <span>Envelope Lining Add-on</span>
                <span id="invoice-lining-type">{liningLabel}</span>
              </div>
              <div className="invoice-row sub-row">
                <span id="invoice-lining-unit">
                  {count} card{count === 1 ? '' : 's'} @ ${liningPrice.toFixed(2)} each
                </span>
                <span id="invoice-lining-total">${liningTotal.toFixed(2)}</span>
              </div>

              <div className="invoice-row">
                <span>Direct Mail Addressing</span>
                <span id="invoice-address-type">
                  {order.addressing === 'ship-guest' ? 'Yes' : 'No'}
                </span>
              </div>
              <div className="invoice-row sub-row">
                <span id="invoice-address-unit">
                  {count} envelope{count === 1 ? '' : 's'} @ ${addressPrice.toFixed(2)} each
                </span>
                <span id="invoice-address-total">${addressTotal.toFixed(2)}</span>
              </div>

              <div className="invoice-divider"></div>

              <div className="invoice-row">
                <span>Shipping Fee</span>
                <span id="invoice-shipping-cost">FREE</span>
              </div>

              <div className="invoice-row">
                <span>Tax (8%)</span>
                <span id="invoice-tax-total">${tax.toFixed(2)}</span>
              </div>

              <div className="invoice-divider"></div>

              <div className="invoice-row invoice-grand-total">
                <span>Total Amount</span>
                <span id="invoice-grand-total-val">${total.toFixed(2)}</span>
              </div>
            </div>

            <div className="invoice-guarantees">
              <div className="guarantee-item">
                <ShieldCheck size={28} style={{ color: 'var(--color-gold)', flexShrink: 0 }} />
                <div>
                  <h5>100% Love-It Guarantee</h5>
                  <p>We review every digital design before printing to ensure absolute perfection.</p>
                </div>
              </div>
              <div className="guarantee-item">
                <Truck size={28} style={{ color: 'var(--color-gold)', flexShrink: 0 }} />
                <div>
                  <h5>Direct Envelope Stuffing</h5>
                  <p>
                    Invitations are individually stuffed, addressed with beautiful calligraphy
                    fonts, and sent directly to guests.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
