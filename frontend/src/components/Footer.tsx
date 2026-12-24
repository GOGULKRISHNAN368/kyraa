import React from 'react';
import { InstagramIcon, FacebookIcon, TwitterIcon, YoutubeIcon } from './SocialIcons';
import { Link } from 'react-router-dom';
import { useHomepageCatalog } from '../services/homepageCatalog';

const aboutLinks = [
  ['About Us', '/about-us'], ['Careers', '/careers'], ['Find a Store', '/store-locator'],
  ['In Store Events', '/events'], ['Press & Media', '/press'], ['Kyraastyle Magazine', '/magazine']
] as const;
const careLinks = [
  ['Contact Us', '/contact-us'], ['Shipping & Delivery', '/shipping-delivery'],
  ['Returns & Exchanges', '/returns-exchanges'], ['Track Your Order', '/orders'],
  ['FAQs', '/faqs'], ['Privacy Policy', '/privacy-policy'], ['Terms of Service', '/terms-conditions']
] as const;
const designerLinks = [
  ['Anita Dongre', '/designers/anita-dongre'], ['Tarun Tahiliani', '/designers/tarun-tahiliani'],
  ['Seema Gujral', '/designers/seema-gujral'], ['Amit Aggarwal', '/designers/amit-aggarwal'],
  ['House of Masaba', '/designers/masaba'], ['Ritu Kumar', '/designers/ritu-kumar'],
  ['A-Z Designer Directory →', '/designers']
] as const;

export const Footer: React.FC = () => {
  const { categories } = useHomepageCatalog();
  return (
    <footer className="bg-[#fbfbfb] border-t border-gray-300 pt-12 pb-8 text-gray-700">
      <div className="wrapperContainer">
        {/* Top Footer: Brand, App Download, and Link Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-gray-200">
          {/* Brand Intro */}
          <div className="lg:col-span-1 flex flex-col items-start">
            <p className="text-xs text-gray-500 font-light leading-relaxed">
              India's premier luxury multi-designer destination showcasing over 1,500 established and emerging couturiers.
            </p>
          </div>

          {/* Column 1: About Kyraastyle */}
          <div>
            <h4 className="font-semibold text-xs text-gray-900 uppercase tracking-wider mb-3.5">
              About Kyraastyle
            </h4>
            <ul className="space-y-2 text-xs font-light text-gray-600">
              {aboutLinks.map(([label, href]) => <li key={href}>{href === '/store-locator' ? <a href="https://www.google.com/maps/search/?api=1&query=10%2C%20Vel%20Kudil%20Building%2C%20Sri%20Dhanam%20Nagar%20Phase%202%2C%20Mylampatti%2C%20Coimbatore%20641062" target="_blank" rel="noreferrer" className="hover:text-black transition-colors">{label}</a> : <Link to={href} className="hover:text-black transition-colors">{label}</Link>}</li>)}
            </ul>
          </div>

          {/* Column 2: Customer Care */}
          <div>
            <h4 className="font-semibold text-xs text-gray-900 uppercase tracking-wider mb-3.5">
              Customer Care
            </h4>
            <ul className="space-y-2 text-xs font-light text-gray-600">
              {careLinks.map(([label, href]) => <li key={href}><Link to={href} className="hover:text-black transition-colors">{label}</Link></li>)}
            </ul>
          </div>

          {/* Column 3: Top Categories */}
          <div>
            <h4 className="font-semibold text-xs text-gray-900 uppercase tracking-wider mb-3.5">
              Top Categories
            </h4>
            <ul className="space-y-2 text-xs font-light text-gray-600">
              {categories.map((category) => <li key={category.slug}><Link to={`/collection/women/${category.slug}`} className="hover:text-black transition-colors">{category.name || category.title || category.slug}</Link></li>)}
            </ul>
          </div>

          {/* Column 4: Top Designers */}
          <div>
            <h4 className="font-semibold text-xs text-gray-900 uppercase tracking-wider mb-3.5">
              Top Designers
            </h4>
            <ul className="space-y-2 text-xs font-light text-gray-600">
              {designerLinks.map(([label, href]) => <li key={href}><Link to={href} className="hover:text-black transition-colors">{label}</Link></li>)}
            </ul>
          </div>
        </div>

        {/* Bottom Strip: Social, Payment Methods & Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-gray-500 font-light">
          {/* Social icons */}
          <div className="flex items-center gap-4">
            <span className="font-semibold uppercase text-gray-900 text-[11px] tracking-wider">
              Follow Us
            </span>
            <div className="flex items-center gap-3 text-gray-700">
              <a href="https://www.instagram.com/kyraastyle" target="_blank" rel="noreferrer" className="hover:text-black">
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a href="https://www.facebook.com/kyraastyle" target="_blank" rel="noreferrer" className="hover:text-black">
                <FacebookIcon className="w-4 h-4" />
              </a>
              <a href="https://twitter.com/kyraastyle" target="_blank" rel="noreferrer" className="hover:text-black">
                <TwitterIcon className="w-4 h-4" />
              </a>
              <a href="https://www.youtube.com" target="_blank" rel="noreferrer" className="hover:text-black">
                <YoutubeIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="flex items-center gap-2">
            <span className="font-semibold uppercase text-gray-900 text-[11px] tracking-wider mr-1">
              We Accept
            </span>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-gray-600">
              <span className="px-2 py-1 bg-white border border-gray-200 rounded-xs">Visa</span>
              <span className="px-2 py-1 bg-white border border-gray-200 rounded-xs">Mastercard</span>
              <span className="px-2 py-1 bg-white border border-gray-200 rounded-xs">Amex</span>
              <span className="px-2 py-1 bg-white border border-gray-200 rounded-xs">PayPal</span>
              <span className="px-2 py-1 bg-white border border-gray-200 rounded-xs">UPI</span>
            </div>
          </div>

          {/* Copyright */}
          <div>
            <p>&copy; {new Date().getFullYear()} Kyraastyle Private Limited. All Rights Reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
