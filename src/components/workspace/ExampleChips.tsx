import React from 'react';
import { EXAMPLE_SNIPPETS } from '../../lib/constants';
import { Chip } from '../common/Chip';
import { Scale, Stethoscope, Landmark } from 'lucide-react';

export interface ExampleChipsProps {
  onSelectExample: (text: string) => void;
}

export const ExampleChips: React.FC<ExampleChipsProps> = ({ onSelectExample }) => {
  const getIcon = (icon: 'legal' | 'medical' | 'banking') => {
    switch (icon) {
      case 'legal':
        return <Scale size={14} className="text-primary-600" />;
      case 'medical':
        return <Stethoscope size={14} className="text-emerald-600" />;
      case 'banking':
        return <Landmark size={14} className="text-amber-600" />;
    }
  };

  return (
    <div className="space-y-2">
      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 select-none">
        OR TRY AN EXAMPLE
      </span>

      <div className="flex flex-wrap gap-2">
        {EXAMPLE_SNIPPETS.map((snippet) => (
          <Chip
            key={snippet.id}
            icon={getIcon(snippet.icon)}
            onClick={() => onSelectExample(snippet.text)}
          >
            {snippet.title}
          </Chip>
        ))}
      </div>
    </div>
  );
};
