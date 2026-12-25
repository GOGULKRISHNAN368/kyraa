import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { HeaderDesktop } from '../components/HeaderDesktop';
import { HeaderMobile } from '../components/HeaderMobile';
import { TopStrip } from '../components/TopStrip';
import { BackButton } from '../components/common/BackButton';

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
    paragraphs: ["India's premier luxury multi-designer destination showcasing established and emerging couturiers.", 'Kyraastyle brings together occasion wear and contemporary fashion in one curated place, with pieces selected for celebrations, gatherings and everyday personal style.', 'Browse the latest collection by category, save your favourite pieces, and contact our styling team if you need help choosing an outfit.']
  },
  careers: { title: 'Careers', paragraphs: ['We welcome enquiries from people interested in fashion, styling, retail and customer care.', 'For current opportunities, share your experience and the kind of role you are looking for with our team using the contact link below. We will get back to you when a suitable opening is available.'] },
  events: { title: 'In Store Events', paragraphs: ['Our in-store events are a chance to explore collections, meet the styling team and get personal guidance for an upcoming occasion.', 'Contact us to ask about upcoming events, availability and appointments. Event schedules can change, so our team can confirm the latest details.'] },
  press: { title: 'Press & Media', paragraphs: ['For editorial, interview, brand and media enquiries, please contact the Kyraastyle team.', 'Include your publication or outlet, enquiry details and preferred timeline so the right person can follow up.'] },
  magazine: { title: 'Kyraastyle Magazine', paragraphs: ['Kyraastyle Magazine brings together fashion notes, occasion inspiration and stories from the world of design.', 'Check back for new editorial updates, or contact our team with a media or styling enquiry.'] },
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
      <BackButton className="mb-1" />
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
