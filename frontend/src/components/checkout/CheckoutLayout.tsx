import React from 'react';
import { Check } from 'lucide-react';
import { Footer } from '../Footer';
import { HeaderDesktop } from '../HeaderDesktop';
import { HeaderMobile } from '../HeaderMobile';
import { TopStrip } from '../TopStrip';
import { BackButton } from '../common/BackButton';

const STEPS = ['Bag', 'Login', 'Address', 'Payment'];

export const CheckoutStepper: React.FC<{ activeStep: number }> = ({ activeStep }) => (
  <div className="mb-8 flex items-center justify-between max-w-3xl mx-auto">
    {STEPS.map((step, index) => {
      const completed = index < activeStep;
      const active = index === activeStep;
      return (
        <React.Fragment key={step}>
          <div className="flex flex-col items-center gap-1.5 min-w-12">
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold border ${
                completed || active
                  ? 'bg-[#6B1D2F] border-[#6B1D2F] text-white'
                  : 'border-gray-300 text-gray-400 bg-white'
              }`}
            >
              {completed ? <Check className="w-3.5 h-3.5" /> : index + 1}
            </span>
            <span className={`text-[10px] sm:text-xs ${active ? 'font-semibold text-[#6B1D2F]' : 'text-gray-500'}`}>
              {step}
            </span>
          </div>
          {index < STEPS.length - 1 && (
            <span className={`h-px flex-1 mx-1.5 sm:mx-3 mb-5 ${index < activeStep ? 'bg-[#6B1D2F]' : 'bg-gray-200'}`} />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

interface CheckoutLayoutProps {
  title: string;
  activeStep: number;
  children: React.ReactNode;
}

export const CheckoutLayout: React.FC<CheckoutLayoutProps> = ({ title, activeStep, children }) => (
  <>
    <TopStrip />
    <HeaderDesktop />
    <HeaderMobile />
    <main className="min-h-[55vh] bg-white py-6 sm:py-10">
      <div className="wrapperContainer">
        <div className="max-w-6xl mx-auto">
          <BackButton className="mb-1" />
          <h1 className="font-serif text-2xl sm:text-3xl text-gray-950 mb-6">{title}</h1>
          <CheckoutStepper activeStep={activeStep} />
          {children}
        </div>
      </div>
    </main>
    <Footer />
  </>
);
