import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { HeaderDesktop } from '../components/HeaderDesktop';
import { HeaderMobile } from '../components/HeaderMobile';
import { TopStrip } from '../components/TopStrip';
import { BackButton } from '../components/common/BackButton';

type CareSection = { title: string; paragraphs: string[] };
type CarePage = { title: string; intro: string; sections: CareSection[] };

const pages: Record<string, CarePage> = {
  '/contact-us': {
    title: 'Contact Us',
    intro: 'Our customer care team can help with products, orders, delivery questions and styling assistance.',
    sections: [
      { title: 'Speak with our team', paragraphs: ['Call or WhatsApp +91 8754170514 for help. For an order enquiry, keep your order number available so we can find the right details.'] },
      { title: 'Visit us', paragraphs: ['10, Vel Kudil Building, Sri Dhanam Nagar Phase 2, Mylampatti, Coimbatore 641062.'] }
    ]
  },
  '/shipping-delivery': {
    title: 'Shipping & Delivery',
    intro: 'We’ll share delivery information for your order and help you follow it through to your address.',
    sections: [
      { title: 'Order processing', paragraphs: ['Processing and dispatch timing can vary by product and availability. Any estimate shown during checkout or in your order details is the best current guide.'] },
      { title: 'Delivery updates', paragraphs: ['When tracking information is available, it appears in your order details. Please make sure your saved address and contact number are correct.'] },
      { title: 'Need help?', paragraphs: ['If an order is delayed or your tracking has not updated, contact customer care with your order number.'] }
    ]
  },
  '/returns-exchanges': {
    title: 'Returns & Exchanges',
    intro: 'Return and exchange availability depends on the product and the terms shown with your order.',
    sections: [
      { title: 'Before requesting a return', paragraphs: ['Check the product and order details for the applicable return or exchange terms. Keep the item, original tags and packaging in their received condition while your request is reviewed.'] },
      { title: 'How to get help', paragraphs: ['Contact customer care with your order number, the item you need help with and a short description of the issue. Our team will confirm the next steps and eligibility.'] },
      { title: 'Refund updates', paragraphs: ['If a refund is approved, its progress depends on the payment method and provider. We’ll share the available update for your order.'] }
    ]
  },
  '/faqs': {
    title: 'Frequently Asked Questions',
    intro: 'Quick answers to common questions about shopping with Kyraa Style.',
    sections: [
      { title: 'How can I check my order?', paragraphs: ['Sign in and open My Orders to view order details and available delivery updates. Contact customer care if you need help accessing an order.'] },
      { title: 'Can I change my order or address?', paragraphs: ['Changes may depend on the order’s processing status. Contact customer care as soon as possible with your order number.'] },
      { title: 'How do I choose a size?', paragraphs: ['Review the size information on the product page. If you need styling or fit help, contact our team before placing the order.'] },
      { title: 'How do returns and exchanges work?', paragraphs: ['Eligibility varies by product. See Returns & Exchanges or contact customer care with your order details.'] },
      { title: 'What payment methods are available?', paragraphs: ['The payment methods currently available are shown during checkout. Never share your password, card PIN or banking one-time code with anyone.'] }
    ]
  },
  '/privacy-policy': {
    title: 'Privacy Policy',
    intro: 'This page explains how Kyraa Style uses information needed to operate the storefront and support your orders.',
    sections: [
      { title: 'Information we use', paragraphs: ['Information you provide, such as your name, email, phone number, delivery address and order details, is used to manage your account, process purchases, arrange delivery and respond to support requests.'] },
      { title: 'Payments and service providers', paragraphs: ['Payments are handled through the payment provider selected at checkout. We share only the information needed with providers that help us deliver orders, operate the website and provide customer support.'] },
      { title: 'Cookies and browser storage', paragraphs: ['The site uses cookies and browser storage for essential features, including maintaining your sign-in session and shopping bag.'] },
      { title: 'Your choices', paragraphs: ['For questions about information associated with your account or order, contact customer care. We may need to verify your identity before handling an account request.'] }
    ]
  },
  '/terms-conditions': {
    title: 'Terms of Service',
    intro: 'These terms describe the basic conditions for using the Kyraa Style website and placing an order.',
    sections: [
      { title: 'Using the website', paragraphs: ['Use the website lawfully and provide accurate account, contact and delivery information. Keep your sign-in code private and do not use another person’s account without permission.'] },
      { title: 'Products and orders', paragraphs: ['Product details, availability, pricing and delivery estimates are shown as accurately as possible and may change. An order is subject to availability and payment authorization where applicable. Order confirmation and updates are shown on the website and sent to the email address on the order when available.'] },
      { title: 'Delivery, returns and exchanges', paragraphs: ['Delivery timing and return or exchange eligibility depend on the product and order details. See Shipping & Delivery and Returns & Exchanges for guidance, or contact customer care for help with a specific order.'] },
      { title: 'Questions', paragraphs: ['If you have a question about these terms or an order, contact customer care before taking further action.'] }
    ]
  }
};

export const CustomerCarePage: React.FC = () => {
  const { pathname } = useLocation();
  const page = pages[pathname.replace(/\/$/, '')] || pages['/faqs'];

  return <>
    <TopStrip />
    <HeaderDesktop />
    <HeaderMobile />
    <main className="wrapperContainer min-h-[55vh] py-10 sm:py-16">
      <BackButton className="mb-1" />
      <article className="mx-auto max-w-3xl">
        <nav aria-label="Breadcrumb" className="mb-5 text-xs text-gray-500">
          <Link to="/" className="hover:text-[#6B1D2F]">Home</Link><span className="px-2">/</span><span>Customer Care</span>
        </nav>
        <h1 className="font-serif text-3xl text-gray-950 sm:text-4xl">{page.title}</h1>
        <p className="mt-3 text-sm leading-7 text-gray-600 sm:text-base">{page.intro}</p>
        <div className="mt-8 divide-y divide-gray-200 border-y border-gray-200">
          {page.sections.map((section) => <section key={section.title} className="py-5">
            <h2 className="font-serif text-xl text-gray-900">{section.title}</h2>
            <div className="mt-2 space-y-2 text-sm leading-7 text-gray-600 sm:text-base">
              {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </section>)}
        </div>
        <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-sm">
          <Link to="/contact-us" className="font-medium text-[#6B1D2F] underline underline-offset-4">Contact customer care</Link>
          <Link to="/shipping-delivery" className="text-gray-700 underline underline-offset-4">Shipping & Delivery</Link>
          <Link to="/returns-exchanges" className="text-gray-700 underline underline-offset-4">Returns & Exchanges</Link>
        </div>
      </article>
    </main>
    <Footer />
  </>;
};
