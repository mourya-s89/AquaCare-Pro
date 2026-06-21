'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { ShoppingBag, Trash2, Plus, Minus, Send, CheckCircle2, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: ''
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Populate user data if logged in
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || ''
      }));
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    setLoading(true);
    try {
      // 1. Compile products details list for WhatsApp & DB
      const productsList = cartItems.map((item) => ({
        id: item.product.id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity
      }));

      // 2. Save enquiry details in the Database
      const dbResponse = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          products: productsList,
          totalAmount: cartTotal
        })
      });

      if (!dbResponse.ok) {
        throw new Error('Failed to create enquiry record');
      }

      const dbData = await dbResponse.json();

      // 3. Fire Confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      // 4. Generate WhatsApp Message Format
      const adminPhone = (process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '916302049285').replace(/\D/g, '');
      const itemsString = cartItems.map((item) => `${item.product.name} (Qty: ${item.quantity})`).join(', ');
      
      const whatsappMessage = 
`Hello,

New Purchase Enquiry

Customer Name: ${formData.name}
Phone: ${formData.phone}
Products: ${itemsString}
Total: ₹${cartTotal.toLocaleString()}

Please contact me.`;

      // 5. Open WhatsApp Redirect Link
      window.open(`https://wa.me/${adminPhone}?text=${encodeURIComponent(whatsappMessage)}`, '_blank');

      setSuccess(true);
      clearCart();
    } catch (err) {
      console.error('Checkout error:', err);
      alert('Something went wrong. Please check your network and try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto py-24 text-center space-y-6 px-4">
        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/20 text-emerald-500 flex items-center justify-center mx-auto">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">Enquiry Dispatched!</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Your quote request was successfully saved in our database. We have redirected you to our admin WhatsApp hotline. Our sales team will get in touch with you shortly.
        </p>
        <div className="pt-4 flex flex-col gap-2">
          <Link
            href="/dashboard"
            className="w-full py-3 bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm rounded-xl transition-all shadow-md"
          >
            Track in Customer Dashboard
          </Link>
          <Link
            href="/products"
            className="w-full py-3 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-250 font-bold text-sm rounded-xl transition-all"
          >
            Browse More Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      
      {/* Title */}
      <div className="border-b border-slate-200 dark:border-slate-850 pb-5">
        <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Shopping Cart</h1>
        <p className="text-xs text-slate-500 dark:text-slate-405 mt-1">Review your selections and request direct sales quotes.</p>
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-3xl p-8 max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center mx-auto text-slate-400 mb-4">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h3 className="font-bold text-lg text-slate-800 dark:text-white">Your cart is empty</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Add water purification systems from our catalog to request a quote.
          </p>
          <Link 
            href="/products" 
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl shadow-md mt-6 transition-all"
          >
            Go to Catalog
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Cart items list (Left 7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            {cartItems.map((item) => (
              <div 
                key={item.product.id}
                className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 p-4 rounded-2xl flex items-center gap-4 shadow-sm"
              >
                <div className="w-16 h-16 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 flex items-center justify-center shrink-0 overflow-hidden">
                  {item.product.images && item.product.images.length > 0 && item.product.images[0] !== '/placeholder-purifier.jpg' ? (
                    <img src={item.product.images[0]} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-slate-400 text-xl">🚰</span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-slate-800 dark:text-white truncate">
                    <Link href={`/products/${item.product.id}`} className="hover:text-sky-500 transition-colors">
                      {item.product.name}
                    </Link>
                  </h4>
                  <span className="text-[10px] font-semibold text-slate-400 bg-slate-50 dark:bg-slate-900 px-2 py-0.5 rounded-full w-fit mt-1 block">
                    {item.product.category}
                  </span>
                  <div className="text-sm font-black text-slate-800 dark:text-white mt-2">
                    ₹{item.product.price.toLocaleString()}
                  </div>
                </div>

                {/* Qty controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                    className="p-1 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-900 text-slate-650"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="text-xs font-bold w-6 text-center">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                    className="p-1 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-900 text-slate-650"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                {/* Remove button */}
                <button
                  onClick={() => removeFromCart(item.product.id)}
                  className="p-2 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                  title="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Checkout Quote Form & Summary (Right 5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Price Summary */}
            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 p-6 rounded-2xl shadow-sm space-y-4">
              <h3 className="font-bold text-sm text-slate-850 dark:text-white uppercase tracking-wider">Quote Summary</h3>
              
              <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">₹{cartTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated GST (18%)</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">Inclusive</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery & Installation</span>
                  <span className="font-semibold text-emerald-500">FREE</span>
                </div>
              </div>

              <hr className="border-slate-100 dark:border-slate-900" />

              <div className="flex justify-between items-baseline">
                <span className="text-sm font-semibold text-slate-800 dark:text-white">Estimated Total</span>
                <span className="text-xl font-black text-slate-800 dark:text-white">₹{cartTotal.toLocaleString()}</span>
              </div>
            </div>

            {/* Address Details Questionnaire */}
            <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 p-6 rounded-2xl shadow-sm">
              <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider mb-4">Enquiry Details</h3>
              
              <form onSubmit={handleCheckout} className="space-y-4 text-xs">
                <div className="flex flex-col gap-1">
                  <label htmlFor="name" className="font-semibold text-slate-550 dark:text-slate-405">Full Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="John Doe"
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="phone" className="font-semibold text-slate-550 dark:text-slate-405">Phone Number</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      placeholder="+91 9876543210"
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white text-xs"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="email" className="font-semibold text-slate-550 dark:text-slate-405">Email</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="name@example.com"
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="address" className="font-semibold text-slate-550 dark:text-slate-405">Installation Address</label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    placeholder="House/Apt No, Floor, Street"
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="city" className="font-semibold text-slate-550 dark:text-slate-405">City</label>
                    <input
                      type="text"
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                      placeholder="Hyderabad"
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white text-xs"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="state" className="font-semibold text-slate-550 dark:text-slate-405">State</label>
                    <input
                      type="text"
                      id="state"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      required
                      placeholder="Telangana"
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-all shadow-md shadow-emerald-500/10 flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-350 disabled:cursor-not-allowed hover:scale-[1.01]"
                >
                  <Send className="h-4 w-4" />
                  {loading ? 'Processing...' : 'Request Quote On WhatsApp'}
                </button>
              </form>
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
}
