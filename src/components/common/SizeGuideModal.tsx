import React, { useState } from 'react';
import { X, Ruler } from 'lucide-react';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({ isOpen, onClose }) => {
  const [unit, setUnit] = useState<'in' | 'cm'>('in');

  if (!isOpen) return null;

  const sizeChart = [
    { size: 'XS', bustIn: '32', waistIn: '26', hipIn: '35', bustCm: '81', waistCm: '66', hipCm: '89' },
    { size: 'S', bustIn: '34', waistIn: '28', hipIn: '37', bustCm: '86', waistCm: '71', hipCm: '94' },
    { size: 'M', bustIn: '36', waistIn: '30', hipIn: '39', bustCm: '91', waistCm: '76', hipCm: '99' },
    { size: 'L', bustIn: '38', waistIn: '32', hipIn: '41', bustCm: '97', waistCm: '81', hipCm: '104' },
    { size: 'XL', bustIn: '40', waistIn: '34', hipIn: '43', bustCm: '102', waistCm: '86', hipCm: '109' },
    { size: 'XXL', bustIn: '42', waistIn: '36', hipIn: '45', bustCm: '107', waistCm: '91', hipCm: '114' }
  ];

  return (
    <div
      className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl max-w-xl w-full p-6 shadow-2xl relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Ruler className="w-5 h-5 text-[#8c6b3e]" />
            <h3 className="font-serif text-xl text-gray-900 tracking-wide font-medium">
              Size & Fit Measurement Guide
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close size guide"
            className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-600 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Unit Toggle */}
        <div className="flex items-center justify-between mt-4 mb-4">
          <p className="text-xs text-gray-500 font-light">
            Standard Indian Luxury Couture Sizing Chart
          </p>
          <div className="flex items-center bg-gray-100 p-0.5 rounded-full text-xs font-medium">
            <button
              onClick={() => setUnit('in')}
              className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                unit === 'in' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              Inches (in)
            </button>
            <button
              onClick={() => setUnit('cm')}
              className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                unit === 'cm' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              Centimeters (cm)
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#faf8f5] text-gray-800 uppercase font-semibold text-[10px] tracking-wider border-b border-gray-200">
              <tr>
                <th className="py-2.5 px-3">Size</th>
                <th className="py-2.5 px-3">Bust ({unit})</th>
                <th className="py-2.5 px-3">Waist ({unit})</th>
                <th className="py-2.5 px-3">Hip ({unit})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-light text-gray-700">
              {sizeChart.map((row) => (
                <tr key={row.size} className="hover:bg-amber-50/40 transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-gray-900">{row.size}</td>
                  <td className="py-2.5 px-3">{unit === 'in' ? row.bustIn : row.bustCm}</td>
                  <td className="py-2.5 px-3">{unit === 'in' ? row.waistIn : row.waistCm}</td>
                  <td className="py-2.5 px-3">{unit === 'in' ? row.hipIn : row.hipCm}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Measuring Tips */}
        <div className="mt-4 p-3.5 bg-[#faf8f5] rounded-lg border border-gray-200/60 text-xs text-gray-600 space-y-1.5 font-light">
          <div className="font-semibold text-gray-900 text-[11px] uppercase tracking-wider">
            How to Measure
          </div>
          <p><strong className="font-medium text-gray-800">Bust:</strong> Measure around the fullest part of your chest under your arms.</p>
          <p><strong className="font-medium text-gray-800">Waist:</strong> Measure around your natural waistline, keeping tape comfortably loose.</p>
          <p><strong className="font-medium text-gray-800">Hip:</strong> Stand with feet together and measure around the fullest part of your hips.</p>
          <p className="text-[11px] text-[#8c6b3e] pt-1">
            ✦ All Kyraa Style garments include an extra 2-inch inner seam allowance for custom tailoring adjustments.
          </p>
        </div>
      </div>
    </div>
  );
};
