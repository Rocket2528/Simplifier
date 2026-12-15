import React from 'react';
import { EXAMPLE_SNIPPETS } from '../../lib/constants';
import { Chip } from '../common/Chip';
import { Scale, Stethoscope, Landmark } from 'lucide-react';

export interface ExampleChipsProps {
  onSelectExample: (text: string) => void;
  selectedText?: string;
}

export const ExampleChips: React.FC<ExampleChipsProps> = ({
  onSelectExample,
  selectedText,
}) => {
  const getIcon = (icon: 'legal' | 'medical' | 'banking') => {
    switch (icon) {
      case 'legal':
        return <Scale size={14} className="text-current" />;
      case 'medical':
        return <Stethoscope size={14} className="text-current" />;
      case 'banking':
        return <Landmark size={14} className="text-current" />;
    }
  };

  return (
    <div className="space-y-2">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted select-none">
        Or try an example
      </span>

      <div className="flex flex-wrap gap-2">
        {EXAMPLE_SNIPPETS.map((snippet) => {
          const isSelected = selectedText?.trim() === snippet.text.trim();
          return (
            <Chip
              key={snippet.id}
              variant={isSelected ? 'active' : 'example'}
              icon={getIcon(snippet.icon)}
              onClick={() => onSelectExample(snippet.text)}
            >
              {snippet.title}
            </Chip>
          );
        })}
      </div>
    </div>
  );
};
