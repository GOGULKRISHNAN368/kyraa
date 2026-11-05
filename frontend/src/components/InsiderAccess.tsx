import React, { useState } from 'react';

export const InsiderAccess: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
    }
  };

  return (
    <section className="bg-[#111111] text-white py-12 lg:py-16 border-t border-gray-800">
      <div className="wrapperContainer max-w-3xl text-center">
        <span className="text-[10px] uppercase tracking-widest text-[#c5a880] font-semibold block mb-2">
          Exclusive Privileges
        </span>
        <h2 className="font-serif text-2xl lg:text-3xl text-white tracking-wide">
          Get Insider Access
        </h2>
        <p className="text-xs lg:text-sm text-gray-400 font-light mt-2 max-w-lg mx-auto leading-relaxed">
          Be the first to discover new season drops, private designer sales, and exclusive invitations.
        </p>

        {subscribed ? (
          <div className="mt-6 p-4 bg-white/10 rounded-xs border border-[#c5a880]/40 max-w-md mx-auto">
            <p className="text-sm text-[#e4cfb3] font-medium">
              Thank you for subscribing to Kyraastyle Insider!
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2 max-w-md mx-auto"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              className="w-full sm:flex-1 px-4 py-2.5 text-xs lg:text-sm bg-white/10 border border-gray-700 focus:border-[#c5a880] text-white placeholder:text-gray-500 rounded-xs focus:outline-none"
            />
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 bg-[#c5a880] hover:bg-[#b38e5d] text-black text-xs lg:text-sm font-semibold uppercase tracking-wider transition-colors rounded-xs cursor-pointer flex-shrink-0"
            >
              Subscribe
            </button>
          </form>
        )}
      </div>
    </section>
  );
};

