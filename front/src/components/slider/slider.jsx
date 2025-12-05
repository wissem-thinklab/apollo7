import React from "react";
// import { useTranslation } from "../../locals/TranslationContext";

const cashoutValues = [
  0, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 100, 500, 1000
];

export default function Slider({ value, onChange }) {
//   const { t } = useTranslation();

  const handleChange = (e) => {
    const index = parseInt(e.target.value);
    onChange(cashoutValues[index]);
  };

  return (
    <div className="flex flex-col items-center w-full gap-2">
      <div className="flex justify-between w-full text-sm md:text-base text-gray-400">
        <span>Auto Cashout:</span>
        <span className="text-white font-semibold">
          {value === 0 ? "off" : `${value}x`}
        </span>
      </div>
      
      <div className="flex justify-between w-full items-center gap-0.5 text-xs text-gray-500">
        <span>OFF</span>
        <input
        type="range"
        min="0"
        max={cashoutValues.length - 1}
        step="1"
        value={cashoutValues.indexOf(value)}
        onChange={handleChange}
        className="w-full h-2 bg-[#1a2333] rounded-lg appearance-none cursor-pointer accent-[#00b87c]"
      />
        <span>MAX</span>
      </div>
    </div>
  );
}