'use client';
/* oxlint-disable react-compiler -- cart data is intentionally hydrated from browser-only storage. */

import { useState, useSyncExternalStore, type MouseEvent } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { invoiceRequestSchema } from '@/lib/validations';
import { cartSnapshot, subscribeToCart, type StoredCart } from '@/lib/cart';
import {
  WHATSAPP_PHONE_DISPLAY,
  PAYMENT_METHODS,
  deliveryFeeFor,
  DELIVERY_SUMMARY,
  whatsappUrl,
} from '@/lib/commerce';
import { useLocale } from '@/components/locale-provider';

const emptyCart: StoredCart = {};

export default function InvoicePage() {
  const { market, formatPrice } = useLocale();
  const [message, setMessage] = useState('');
  // Live cart, kept in step with other open tabs; empty until read in the browser.
  const cart = useSyncExternalStore(subscribeToCart, cartSnapshot, () => emptyCart);

  function invoiceDetailsFor(form: HTMLFormElement) {
    const raw = Object.fromEntries(new FormData(form));
    const request = invoiceRequestSchema.safeParse({
      firstName: raw.firstName,
      lastName: raw.lastName,
      email: raw.email,
      phone: raw.phone,
      address: raw.billingAddress,
      city: raw.city,
      state: raw.state,
      postalCode: raw.postalCode,
      company: raw.company,
      taxId: raw.taxId,
      purchaseOrder: raw.purchaseOrder,
      notes: raw.notes,
      paymentMethod: raw.paymentMethod,
    });
    if (!request.success) return null;
    const cartItems = Object.values(cart);
    const subtotal = cartItems.reduce(
      (total, { product, quantity }) => total + (product.retailPrice ?? 0) * quantity,
      0,
    );
    const items = cartItems.map(
      ({ product, quantity }) =>
        `• ${product.name} (${product.brand}) × ${quantity}${product.retailPrice ? ` — ${formatPrice(product.retailPrice)} each` : ''}`,
    );
    const details = [
      'Hello SolarHome Energy Backup, I would like to request an invoice.',
      '',
      `Name: ${request.data.firstName} ${request.data.lastName}`,
      request.data.company ? `Company: ${request.data.company}` : '',
      `Email: ${request.data.email}`,
      `Phone: ${request.data.phone}`,
      `Preferred payment method: ${request.data.paymentMethod}`,
      `Billing address: ${request.data.address}, ${request.data.city}, ${request.data.state} ${request.data.postalCode}`,
      request.data.taxId ? `Tax/VAT number: ${request.data.taxId}` : '',
      request.data.purchaseOrder ? `PO number: ${request.data.purchaseOrder}` : '',
      request.data.notes ? `Notes: ${request.data.notes}` : '',
      '',
      'Requested items:',
      ...(items.length ? items : ['• I will confirm the selected products with the support team.']),
      ...(items.length
        ? [
            '',
            `Merchandise subtotal: ${formatPrice(subtotal)}`,
            `Delivery (${market.label}): ${formatPrice(deliveryFeeFor(cartItems.length, market.country))}`,
            `Total before tax: ${formatPrice(subtotal + deliveryFeeFor(cartItems.length, market.country))}`,
          ]
        : []),
    ].filter(Boolean).join('\n');
    return { request, details };
  }

  async function submit(event: {
    preventDefault: () => void;
    currentTarget: HTMLFormElement;
  }) {
    event.preventDefault();
    const form = event.currentTarget;
    const invoice = invoiceDetailsFor(form);
    if (!invoice) {
      setMessage(
        'Please complete the required fields, including your state, with a valid email and phone number.',
      );
      return;
    }
    const { request, details } = invoice;
    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;
    if (!accessKey) {
      setMessage('Email checkout is temporarily unavailable. Please use WhatsApp or email support below.');
      return;
    }
    setMessage('Sending your invoice request…');
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `Invoice request from ${request.data.firstName} ${request.data.lastName}`,
          from_name: 'SolarHome Energy Backup invoice checkout',
          email: request.data.email,
          replyto: request.data.email,
          message: details,
        }),
      });
      const result = (await response.json()) as { success?: boolean; message?: string };
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'The invoice request could not be sent.');
      }
      setMessage('Your invoice request was sent. Our team will reply with availability, delivery, and payment instructions.');
    } catch {
      setMessage('We could not send the email request right now. Please use WhatsApp or email support below.');
    }
  }

  function sendInvoiceThroughWhatsApp(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    const form = event.currentTarget.form;
    if (!form) return;
    const invoice = invoiceDetailsFor(form);
    if (!invoice) {
      setMessage('Please complete the required fields, including your state, with a valid email and phone number.');
      return;
    }
    setMessage('Opening WhatsApp with your invoice request…');
    window.location.assign(whatsappUrl(invoice.details));
  }

  const items = Object.values(cart);
  const subtotal = items.reduce(
    (total, { product, quantity }) =>
      total + (product.retailPrice ?? 0) * quantity,
    0,
  );
  return (
    <main className="page-shell">
      <header>
        <p className="eyebrow">Invoice checkout</p>
        <h1>Purchase the way your business works.</h1>
        <p>
          Request an invoice for your selected products, contractor purchases,
          or a business order. Final products, delivery, and pricing are
          reviewed before payment.
        </p>
      </header>
      <div className="invoice-grid">
        <form className="form-card" onSubmit={submit}>
          <h2>Request an invoice</h2>
          <div className="form-grid">
            <label>
              First name *<input required name="firstName" />
            </label>
            <label>
              Last name *<input required name="lastName" />
            </label>
            <label>
              Company
              <input name="company" autoComplete="organization" />
            </label>
            <label>
              Email *
              <input required name="email" type="email" autoComplete="email" />
            </label>
            <label>
              Phone *
              <input required name="phone" type="tel" autoComplete="tel" />
            </label>
            <label>
              Preferred payment method *
              <select required name="paymentMethod" defaultValue="">
                <option value="" disabled>
                  Choose a payment method
                </option>
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </label>
            <label>
              City *<input required name="city" autoComplete="address-level2" />
            </label>
            <label className="wide">
              Billing address *
              <input
                required
                name="billingAddress"
                autoComplete="street-address"
              />
            </label>
            <label>
              State or province *
              <input
                required
                name="state"
                autoComplete="address-level1"
                placeholder="Enter your state or province"
              />
            </label>
            <label>
              ZIP code *
              <input required name="postalCode" autoComplete="postal-code" inputMode="numeric" />
            </label>
            <label>
              Tax/VAT number
              <input name="taxId" />
            </label>
            <label className="wide">
              PO number
              <input name="purchaseOrder" />
            </label>
            <label className="wide">
              Order notes
              <textarea
                name="notes"
                rows={4}
                placeholder="Tell us about the equipment or system you are planning for."
              />
            </label>
          </div>
          <button className="button dark" type="submit">
            Send invoice request by email
          </button>
          <button
            className="button outline-button invoice-email-option"
            type="button"
            onClick={sendInvoiceThroughWhatsApp}
          >
            Request invoice through WhatsApp
          </button>
          <p className="form-help">
            Invoice requests are sent to{' '}
            <a href="mailto:info@solarhomenergybackup.com">info@solarhomenergybackup.com</a>.
            Prefer a chat? Use WhatsApp above.
          </p>
          {message && (
            <p className="notice" style={{ marginTop: 18 }} key={message}>
              {message}
            </p>
          )}
        </form>
        <aside className="aside-card">
          <CheckCircle2 size={24} />
          <h2>What happens next</h2>
          {items.length ? (
            <>
              <div className="order-lines">
                {items.map(({ product, quantity }) => (
                  <div key={product.id}>
                    <span>{product.name}</span>
                    <b>Qty <span translate="no">{quantity}</span></b>
                  </div>
                ))}
              </div>
              <dl className="invoice-summary">
                <div>
                  <dt>Items subtotal</dt>
                  <dd translate="no">{formatPrice(subtotal)}</dd>
                </div>
                <div>
                  <dt>Delivery</dt>
                  <dd translate="no">{formatPrice(deliveryFeeFor(items.length, market.country))}</dd>
                </div>
                <div className="total">
                  <dt>Total before tax</dt>
                  <dd translate="no">{formatPrice(subtotal + deliveryFeeFor(items.length, market.country))}</dd>
                </div>
              </dl>
              <p className="notice">{DELIVERY_SUMMARY}</p>
            </>
          ) : (
            <p>
              Add products to your cart and they will be included with this
              invoice request.
            </p>
          )}
          <ol>
            <li>We review your request and selected equipment.</li>
            <li>We confirm availability, delivery, and your final total.</li>
            <li>
              We send an invoice and the selected payment instructions after
              approval.
            </li>
          </ol>
          <div className="invoice-whatsapp">
            <MessageCircle size={21} />
            <div>
              <b>Need invoice help?</b>
              <span>Chat with our invoice team on WhatsApp.</span>
            </div>
            <a
              href={whatsappUrl(
                'Hello SolarHome Energy Backup, I need help with an invoice request.',
              )}
              target="_blank"
              rel="noreferrer"
            >
              {WHATSAPP_PHONE_DISPLAY}
            </a>
          </div>
          <p className="invoice-email-note">
            Email invoice support: <a href="mailto:info@solarhomenergybackup.com">info@solarhomenergybackup.com</a>
          </p>
        </aside>
      </div>
    </main>
  );
}
