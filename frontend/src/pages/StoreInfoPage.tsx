import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { HeaderDesktop } from '../components/HeaderDesktop';
import { HeaderMobile } from '../components/HeaderMobile';
import { TopStrip } from '../components/TopStrip';

const designerNames: Record<string, string> = {
  'anita-dongre': 'Anita Dongre',
  'tarun-tahiliani': 'Tarun Tahiliani',
  'seema-gujral': 'Seema Gujral',
  'amit-aggarwal': 'Amit Aggarwal',
  masaba: 'House of Masaba',
  'ritu-kumar': 'Ritu Kumar'
};

const pageCopy: Record<string, { title: string; paragraphs: string[] }> = {
  'about-us': {
    title: 'About Kyraastyle',
    paragraphs: ["India's premier luxury multi-designer destination showcasing established and emerging couturiers.", 'Explore the current collection of occasion wear, contemporary styles and curated pieces from Kyraastyle.']
  },
  careers: { title: 'Careers', paragraphs: ['For career opportunities with Kyraastyle, contact our team using the support link below.'] },
  events: { title: 'In Store Events', paragraphs: ['Contact our team for information about upcoming in-store events and appointments.'] },
  press: { title: 'Press & Media', paragraphs: ['For press and media enquiries, please contact the Kyraastyle team.'] },
  magazine: { title: 'Kyraastyle Magazine', paragraphs: ['Our editorial and style updates are being prepared. Contact our team for the latest Kyraastyle stories.'] },
  'contact-us': { title: 'Contact Us', paragraphs: ['Our styling support team can help with product, order and store enquiries.'] },
  'shipping-delivery': { title: 'Shipping & Delivery', paragraphs: ['Delivery availability and timing are confirmed for each order. Contact our team if you need help with a delivery.'] },
  'returns-exchanges': { title: 'Returns & Exchanges', paragraphs: ['Return and exchange eligibility can depend on the item and order. Contact our team with your order details for assistance.'] },
  faqs: { title: 'FAQs', paragraphs: ['For help with shopping, orders, delivery or returns, contact our customer care team.'] },
  'privacy-policy': {
    title: 'Privacy Policy',
    paragraphs: ['Kyraastyle uses the contact, delivery and order information you provide to manage your account, process purchases, arrange delivery and respond to support requests.', 'Payment details are handled by the payment service provider. Kyraastyle does not ask you to share card passwords or one-time banking codes with customer support.', 'The website may use browser storage and cookies for essential features such as your session and shopping bag. We share the information needed to complete an order with service providers involved in payment, delivery and customer support.', 'To ask about or update information associated with an order, contact customer care.']
  },
  'terms-conditions': {
    title: 'Terms of Service',
    paragraphs: ['By using this website, you agree to use it lawfully and to provide accurate details when placing an order.', 'Product availability, pricing and delivery estimates may change. An order is subject to confirmation and successful payment authorization where applicable.', 'For order changes, delivery questions, returns or exchanges, contact customer care with your order details.']
  },
  designers: { title: 'Designer Directory', paragraphs: ['Browse the designers featured by Kyraastyle or explore the current product collection.'] }
};

export const StoreInfoPage: React.FC = () => {
  const { slug = '' } = useParams();
  const designerTitle = designerNames[slug];
  const page = designerTitle
    ? { title: designerTitle, paragraphs: ['Contact our styling team for current availability and pieces from this designer.'] }
    : pageCopy[slug] || pageCopy.designers;

  return <>
    <TopStrip />
    <HeaderDesktop />
    <HeaderMobile />
    <main className="wrapperContainer min-h-[55vh] py-10 sm:py-16">
      <article className="mx-auto max-w-3xl">
        <h1 className="mb-5 font-serif text-3xl text-gray-950 sm:text-4xl">{page.title}</h1>
        <div className="space-y-4 text-sm leading-7 text-gray-600 sm:text-base">
          {page.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="https://api.whatsapp.com/send?phone=918754170514" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#6B1D2F] px-5 text-sm font-semibold text-white">Contact customer care</a>
          <Link to="/" className="inline-flex min-h-11 items-center justify-center rounded-md border border-gray-300 px-5 text-sm font-medium text-gray-800">Continue shopping</Link>
        </div>
      </article>
    </main>
    <Footer />
  </>;
};
