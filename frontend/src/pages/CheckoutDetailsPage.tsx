import React, { FormEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, MapPin, Plus } from 'lucide-react';
import { CheckoutLayout } from '../components/checkout/CheckoutLayout';
import { OrderSummary, SummaryItem } from '../components/checkout/OrderSummary';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { AddressInput, BagSummary, ShippingAddress, checkoutApi } from '../services/checkoutService';

const EMPTY_ADDRESS: AddressInput = {
  fullName: '',
  mobile: '',
  pincode: '',
  addressLine1: '',
  addressLine2: '',
  landmark: '',
  city: '',
  state: '',
  type: 'Home'
};

const normalizeIndianMobile = (value: string) => {
  let digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  return digits;
};
const isValidIndianMobile = (value: string) => /^[6-9]\d{9}$/.test(normalizeIndianMobile(value));

const CheckoutDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const { items, isLoading: isCartLoading } = useCart();
  const [addresses, setAddresses] = useState<ShippingAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [address, setAddress] = useState<AddressInput>(EMPTY_ADDRESS);
  const [profile, setProfile] = useState({ fullName: '', email: '', mobile: '' });
  const [pricing, setPricing] = useState<BagSummary | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isLookingUpPin, setIsLookingUpPin] = useState(false);
  const [pinMessage, setPinMessage] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!user) return;
    setProfile({ fullName: user.fullName, email: user.email, mobile: normalizeIndianMobile(user.mobile || '') });
    setAddress((current) => ({
      ...current,
      fullName: current.fullName || user.fullName,
      mobile: current.mobile || normalizeIndianMobile(user.mobile || '')
    }));
    setCouponCode(sessionStorage.getItem('kyraa_checkout_coupon') || '');

    Promise.all([checkoutApi.listAddresses(), checkoutApi.getBag(sessionStorage.getItem('kyraa_checkout_coupon') || '')])
      .then(([savedAddresses, bag]) => {
        setAddresses(savedAddresses);
        const savedId = sessionStorage.getItem('kyraa_selected_address');
        const selected = savedAddresses.find((entry) => entry._id === savedId)
          || savedAddresses.find((entry) => entry.isDefault);
        if (selected) {
          setSelectedAddressId(selected._id);
          setIsAddingAddress(false);
          setProfile((current) => ({
            ...current,
            mobile: isValidIndianMobile(current.mobile) ? normalizeIndianMobile(current.mobile) : normalizeIndianMobile(selected.mobile || '')
          }));
          setAddress((current) => ({ ...current, mobile: current.mobile || normalizeIndianMobile(selected.mobile || '') }));
        } else {
          setIsAddingAddress(true);
        }
        setPricing(bag);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        setFormError(error instanceof Error ? error.message : 'Checkout details could not be loaded.');
        setIsLoading(false);
      });
  }, [user]);

  const summaryItems = useMemo<SummaryItem[]>(() => items.map((item) => ({
    id: item.id,
    name: item.product.name,
    image: item.product.images[0] || '',
    details: `Size ${item.selectedSize} · ${item.selectedColor.name}`,
    quantity: item.quantity,
    unitPrice: item.product.price,
    lineTotal: item.product.price * item.quantity
  })), [items]);

  const updateAddressField = (field: keyof AddressInput, value: string | boolean) => {
    setAddress((current) => ({ ...current, [field]: value }));
  };

  const lookupPincode = async () => {
    const pincode = address.pincode.trim();
    if (!/^\d{6}$/.test(pincode)) {
      setPinMessage('Enter a 6-digit pincode to look up city and state.');
      return;
    }

    setIsLookingUpPin(true);
    setPinMessage('');
    try {
      const response = await fetch(`https://api.postalpincode.in/pincode/${encodeURIComponent(pincode)}`);
      if (!response.ok) throw new Error('Postal lookup is temporarily unavailable.');
      const result = await response.json();
      const postOffice = result?.[0]?.PostOffice?.[0];
      if (!postOffice) {
        setPinMessage('We could not find this pincode. Please enter the city and state manually.');
      } else {
        setAddress((current) => ({
          ...current,
          city: postOffice.District || current.city,
          state: postOffice.State || current.state
        }));
        setPinMessage(`Location found: ${postOffice.District}, ${postOffice.State}.`);
      }
    } catch (error) {
      setPinMessage(error instanceof Error ? error.message : 'City and state lookup failed; enter them manually.');
    } finally {
      setIsLookingUpPin(false);
    }
  };

  const continueToPayment = async (event: FormEvent) => {
    event.preventDefault();
    setFormError('');
    setIsSaving(true);
    try {
      if (!user) throw new Error('Please sign in again to continue.');
      if (!isValidIndianMobile(profile.mobile)) throw new Error('Enter a valid 10-digit Indian mobile number.');

      let chosenAddress = addresses.find((entry) => entry._id === selectedAddressId);
      if (isAddingAddress || !chosenAddress) {
        const created = await checkoutApi.createAddress({
          ...address,
          mobile: isValidIndianMobile(address.mobile) ? normalizeIndianMobile(address.mobile) : normalizeIndianMobile(profile.mobile),
          isDefault: addresses.length === 0 || address.isDefault === true
        });
        setAddresses((current) => [created, ...current]);
        chosenAddress = created;
      } else if (!isValidIndianMobile(chosenAddress.mobile)) {
        chosenAddress = await checkoutApi.updateAddress(chosenAddress._id, {
          ...chosenAddress,
          mobile: normalizeIndianMobile(profile.mobile)
        });
        setAddresses((current) => current.map((entry) => entry._id === chosenAddress?._id ? chosenAddress! : entry));
      }
      if (!chosenAddress) throw new Error('Please choose a delivery address.');
      if (!isValidIndianMobile(chosenAddress.mobile)) throw new Error('Add a valid 10-digit Indian mobile number to the delivery address.');

      const profileMobile = isValidIndianMobile(user.mobile || '')
        ? normalizeIndianMobile(user.mobile || '')
        : normalizeIndianMobile(chosenAddress.mobile);
      await updateProfile({ ...profile, mobile: profileMobile });

      sessionStorage.setItem('kyraa_selected_address', chosenAddress._id);
      navigate('/checkout/payment');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'We could not save your details.');
    } finally {
      setIsSaving(false);
    }
  };

  const total = pricing?.total ?? 0;
  const content = (
    <div className="grid lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.8fr)] gap-5 lg:gap-8 items-start pb-20 lg:pb-0">
      <form id="checkout-address-form" onSubmit={(event) => void continueToPayment(event)} className="space-y-5">
        <section className="border border-gray-200 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg text-gray-950">Personal Details</h2>
            <span className="text-[10px] uppercase tracking-wider text-gray-500">Used for order updates</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="text-xs text-gray-700">
              Full name
              <input required value={profile.fullName} onChange={(event) => setProfile({ ...profile, fullName: event.target.value })} className="mt-1.5 w-full border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#6B1D2F]" />
            </label>
            <label className="text-xs text-gray-700">
              Email address
              <input required type="email" value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} className="mt-1.5 w-full border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#6B1D2F]" />
            </label>
            <label className="text-xs text-gray-700 sm:col-span-2">
              Mobile number
              <input required type="tel" inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} value={profile.mobile} onChange={(event) => { const mobile = event.target.value.replace(/\D/g, '').slice(0, 10); setProfile({ ...profile, mobile }); setAddress((current) => ({ ...current, mobile })); }} aria-describedby="checkout-mobile-hint" className="mt-1.5 w-full border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#6B1D2F]" />
              <span id="checkout-mobile-hint" className="mt-1 block text-[10px] text-gray-500">Enter a 10-digit Indian mobile number.</span>
            </label>
          </div>
        </section>

        <section className="border border-gray-200 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-serif text-lg text-gray-950">Shipping Address</h2>
            {!isAddingAddress && (
              <button type="button" onClick={() => setIsAddingAddress(true)} className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B1D2F] uppercase tracking-wider">
                <Plus className="w-3.5 h-3.5" /> Add new address
              </button>
            )}
          </div>

          {addresses.length > 0 && (
            <div className="space-y-2 mb-4">
              {addresses.map((saved) => (
                <label key={saved._id} className={`flex gap-3 p-3 border cursor-pointer ${selectedAddressId === saved._id && !isAddingAddress ? 'border-[#6B1D2F] bg-[#FAF8F5]' : 'border-gray-200'}`}>
                  <input
                    type="radio"
                    name="saved-address"
                    checked={selectedAddressId === saved._id && !isAddingAddress}
                    onChange={() => {
                      setSelectedAddressId(saved._id);
                      setIsAddingAddress(false);
                    }}
                    className="accent-[#6B1D2F] mt-1"
                  />
                  <span className="text-xs text-gray-700 leading-relaxed">
                    <span className="font-semibold text-gray-950">{saved.fullName} · {saved.type}</span>
                    {saved.isDefault && <span className="ml-2 text-[9px] uppercase tracking-wider text-emerald-700">Default</span>}
                    <span className="block">{saved.addressLine1}{saved.addressLine2 ? `, ${saved.addressLine2}` : ''}{saved.landmark ? `, ${saved.landmark}` : ''}</span>
                    <span className="block">{saved.city}, {saved.state} — {saved.pincode} · {saved.mobile}</span>
                  </span>
                </label>
              ))}
            </div>
          )}

          {isAddingAddress ? (
            <div className="border-t border-gray-200 pt-4">
              {addresses.length > 0 && (
                <button type="button" onClick={() => setIsAddingAddress(false)} className="text-xs text-[#8c6b3e] underline mb-3">
                  Use a saved address instead
                </button>
              )}
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="text-xs text-gray-700">
                  Full name
                  <input required value={address.fullName} onChange={(event) => updateAddressField('fullName', event.target.value)} className="mt-1.5 w-full border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#6B1D2F]" />
                </label>
                <label className="text-xs text-gray-700">
                  Mobile number
                  <input required type="tel" inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} value={address.mobile} onChange={(event) => updateAddressField('mobile', event.target.value.replace(/\D/g, '').slice(0, 10))} className="mt-1.5 w-full border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#6B1D2F]" />
                </label>
                <label className="text-xs text-gray-700 sm:col-span-2">
                  Pincode
                  <div className="flex gap-2 mt-1.5">
                    <input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={address.pincode} onChange={(event) => updateAddressField('pincode', event.target.value.replace(/\D/g, ''))} className="min-w-0 flex-1 border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#6B1D2F]" />
                    <button type="button" onClick={() => void lookupPincode()} disabled={isLookingUpPin} className="px-3 border border-gray-300 text-[10px] uppercase font-semibold tracking-wider disabled:opacity-50">
                      {isLookingUpPin ? 'Looking…' : 'Find city'}
                    </button>
                  </div>
                  {pinMessage && <span role="status" className="block mt-1 text-[11px] text-gray-500">{pinMessage}</span>}
                </label>
                <label className="text-xs text-gray-700 sm:col-span-2">
                  Address line 1
                  <input required value={address.addressLine1} onChange={(event) => updateAddressField('addressLine1', event.target.value)} className="mt-1.5 w-full border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#6B1D2F]" />
                </label>
                <label className="text-xs text-gray-700 sm:col-span-2">
                  Address line 2
                  <input value={address.addressLine2} onChange={(event) => updateAddressField('addressLine2', event.target.value)} className="mt-1.5 w-full border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#6B1D2F]" />
                </label>
                <label className="text-xs text-gray-700">
                  Landmark
                  <input value={address.landmark} onChange={(event) => updateAddressField('landmark', event.target.value)} className="mt-1.5 w-full border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#6B1D2F]" />
                </label>
                <label className="text-xs text-gray-700">
                  City
                  <input required value={address.city} onChange={(event) => updateAddressField('city', event.target.value)} className="mt-1.5 w-full border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#6B1D2F]" />
                </label>
                <label className="text-xs text-gray-700">
                  State
                  <input required value={address.state} onChange={(event) => updateAddressField('state', event.target.value)} className="mt-1.5 w-full border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#6B1D2F]" />
                </label>
                <label className="text-xs text-gray-700">
                  Address type
                  <select value={address.type} onChange={(event) => updateAddressField('type', event.target.value)} className="mt-1.5 w-full border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#6B1D2F]">
                    <option value="Home">Home</option>
                    <option value="Work">Work</option>
                  </select>
                </label>
                <label className="sm:col-span-2 flex items-center gap-2 text-xs text-gray-600">
                  <input type="checkbox" checked={address.isDefault === true} onChange={(event) => updateAddressField('isDefault', event.target.checked)} className="accent-[#6B1D2F]" />
                  Save as my default address
                </label>
              </div>
            </div>
          ) : addresses.length === 0 ? (
            <div className="text-sm text-gray-500 flex items-center gap-2"><MapPin className="w-4 h-4" /> Add a delivery address to continue.</div>
          ) : null}
        </section>

        {formError && <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{formError}</p>}
        <button type="submit" disabled={isSaving || isLoading} className="hidden lg:flex w-full py-3.5 bg-[#6B1D2F] hover:bg-[#521422] text-white text-xs font-semibold uppercase tracking-widest justify-center disabled:opacity-50">
          {isSaving ? 'Saving details…' : 'Continue to Payment'}
        </button>
      </form>

      <div className="lg:sticky lg:top-28">
        <OrderSummary
          items={summaryItems}
          subtotal={pricing?.subtotal ?? 0}
          shipping={pricing?.shipping ?? 0}
          discount={pricing?.discount ?? 0}
          total={total}
        />
      </div>
      <button
        type="submit"
        form="checkout-address-form"
        disabled={isSaving || isLoading}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 py-4 bg-[#6B1D2F] text-white text-xs font-semibold uppercase tracking-wider disabled:opacity-50"
      >
        {isSaving ? 'Saving details…' : `Continue to Payment${total ? ` · ₹${total.toLocaleString('en-IN')}` : ''}`}
      </button>
    </div>
  );

  return (
    <CheckoutLayout title="Personal Details & Delivery" activeStep={2}>
      {isLoading || isCartLoading ? (
        <div className="py-16 text-center text-sm text-gray-500">Loading your saved details…</div>
      ) : (
        content
      )}
    </CheckoutLayout>
  );
};

export default CheckoutDetailsPage;
