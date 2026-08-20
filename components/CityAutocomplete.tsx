import React, { useState, useEffect, useRef } from 'react';
import { searchCities } from '../services/brazilCities';

interface CityAutocompleteProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const CityAutocomplete: React.FC<CityAutocompleteProps> = ({ label, value, onChange, placeholder }) => {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    onChange(val);

    if (val.trim().length > 0) {
      const list = searchCities(val, 10);
      setSuggestions(list);
      setIsOpen(list.length > 0);
    } else {
      setSuggestions([]);
      setIsOpen(false);
    }
  };

  const handleFocus = () => {
    if (value.trim().length > 0) {
      const list = searchCities(value, 10);
      setSuggestions(list);
      setIsOpen(list.length > 0);
    }
  };

  const selectSuggestion = (city: string) => {
    onChange(city);
    setIsOpen(false);
    setSuggestions([]);
  };

  return (
    <div className="relative" ref={containerRef}>
      <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">{label}</label>
      <div className="relative">
        <input
          required
          type="text"
          className="w-full border border-gray-200 rounded-2xl p-4 bg-gray-50 font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all text-sm text-gray-900"
          value={value}
          onChange={handleInputChange}
          onFocus={handleFocus}
          placeholder={placeholder || "Digite a cidade (Ex: Paulínia - SP)"}
        />
      </div>

      {isOpen && suggestions.length > 0 && (
        <ul className="absolute z-[400] w-full mt-1 bg-white border border-gray-100 rounded-2xl shadow-2xl max-h-56 overflow-y-auto divide-y divide-gray-50">
          {suggestions.map((city, index) => (
            <li
              key={index}
              onClick={() => selectSuggestion(city)}
              className="px-5 py-3.5 hover:bg-blue-50 cursor-pointer text-xs font-black text-gray-800 transition-colors flex items-center justify-between"
            >
              <span>{city}</span>
              <span className="text-[10px] text-blue-600 font-bold uppercase bg-blue-100/50 px-2 py-0.5 rounded-full">Selecionar</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CityAutocomplete;
