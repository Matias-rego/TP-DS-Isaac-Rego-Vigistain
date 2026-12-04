// src/components/layout/Filters/fields/SelectFilter.tsx
import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FilterField } from './FilterField';
import styles from '../Filters.module.css';

export type FilterOptionValue = string | number;

export interface FilterOption<T extends FilterOptionValue = FilterOptionValue> {
  value: T;
  label: string;
}

interface SelectFilterProps<T extends FilterOptionValue> {
  label: string;
  value: T | undefined;
  onChange: (value: T | undefined) => void;
  options: FilterOption<T>[];
  placeholder?: string;
}

export const SelectFilter = <T extends FilterOptionValue>({
  label,
  value,
  onChange,
  options,
  placeholder = 'Todos',
}: SelectFilterProps<T>) => {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const hasValue = value !== undefined && value !== '';
  const selectedIndex = hasValue
    ? Math.max(0, options.findIndex((option) => option.value === value) + 1)
    : 0;

  const listOptions: { value: T | ''; label: string }[] = [
    { value: '', label: placeholder },
    ...options,
  ];

  const selectedLabel = listOptions[selectedIndex]?.label ?? placeholder;

  const chooseOption = (index: number) => {
    const chosen = listOptions[index]?.value;
    if (chosen === '' || chosen === undefined) {
      onChange(undefined);
    } else {
      onChange(chosen);
    }
    setOpen(false);
  };

  return (
    <FilterField label={label}>
      <div className={styles.filterSelectBox}>
        <button
          type="button"
          className={styles.filterSelectTrigger}
          role="combobox"
          aria-label={label}
          aria-expanded={open}
          aria-controls={listId}
          aria-haspopup="listbox"
          aria-activedescendant={open ? `${listId}-option-${activeIndex}` : undefined}
          onClick={() => {
            setActiveIndex(selectedIndex);
            setOpen((current) => !current);
          }}
          onBlur={() => setOpen(false)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              if (!open) {
                setOpen(true);
                setActiveIndex(selectedIndex);
              } else {
                setActiveIndex((index) => Math.min(index + 1, listOptions.length - 1));
              }
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              if (!open) {
                setOpen(true);
                setActiveIndex(selectedIndex);
              } else {
                setActiveIndex((index) => Math.max(index - 1, 0));
              }
            } else if (event.key === 'Enter' && open) {
              event.preventDefault();
              chooseOption(activeIndex);
            } else if (event.key === 'Escape') {
              setOpen(false);
            }
          }}
        >
          <span className={hasValue ? undefined : styles.filterSelectPlaceholder}>
            {selectedLabel}
          </span>
          <ChevronDown
            size={15}
            aria-hidden="true"
            className={`${styles.filterChevron} ${open ? styles.filterChevronOpen : ''}`}
          />
        </button>
        {open && (
          <ul id={listId} className={styles.filterOptions} role="listbox" aria-label={label}>
            {listOptions.map((option, index) => {
              const isSelected =
                option.value === ''
                  ? !hasValue
                  : value === option.value;

              return (
                <li
                  id={`${listId}-option-${index}`}
                  key={option.value === '' ? '__all' : `${typeof option.value}:${String(option.value)}`}
                  role="option"
                  aria-selected={isSelected}
                  className={`${styles.filterOption} ${
                    index === activeIndex ? styles.filterOptionActive : ''
                  } ${isSelected ? styles.filterOptionCurrent : ''}`}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => chooseOption(index)}
                >
                  {option.label}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </FilterField>
  );
};