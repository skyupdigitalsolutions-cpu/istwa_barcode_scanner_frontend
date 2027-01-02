import { useId, useImperativeHandle } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useDropdown } from '../../hooks/useDropdown.js';
import { cn } from '../../utils/cn.js';
import { fieldStyles } from './fieldStyles.js';

// A dropdown in the style of the software, in place of the browser's own one.
// It gives its value like an input does: onChange({ target: { value } }).
export function Select({ options, placeholder, value, className, onChange, onBlur, disabled, ref, ...props }) {
  const listId = useId();
  const choices = placeholder ? [{ value: '', label: placeholder }, ...options] : options;
  const selected = choices.findIndex((choice) => choice.value === (value ?? ''));
  const dropdown = useDropdown({ options: choices, selected, onPick: (next) => onChange({ target: { value: next } }) });
  const { button, list, open, active } = dropdown;
  useImperativeHandle(ref, () => button.current, [button]);
  const isEmpty = !choices[selected] || choices[selected].value === '';

  return (
    <>
      <button {...props} ref={button} type="button" role="combobox" disabled={disabled} popoverTarget={listId}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={listId} aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onKeyDown={dropdown.onKeyDown} onBlur={onBlur}
        className={cn(fieldStyles, 'flex items-center justify-between gap-1 text-left enabled:cursor-pointer', className)}>
        <span className={cn('min-w-0 truncate', isEmpty && 'text-muted')}>{choices[selected]?.label ?? 'Choose'}</span>
        <ChevronDown aria-hidden className={cn('size-4 shrink-0 text-muted transition-transform', open && 'rotate-180')} />
      </button>
      <ul ref={list} id={listId} popover="auto" role="listbox" onBeforeToggle={dropdown.onBeforeToggle} onToggle={dropdown.onToggle}
        className="fixed inset-auto m-0 w-max overflow-y-auto overscroll-contain rounded-lg border border-line bg-surface p-1 text-base text-ink shadow-lg print:hidden">
        {choices.map((choice, index) => (
          // The button keeps the keyboard focus, so a press on the list must not take it away.
          <li key={choice.value} id={`${listId}-${index}`} role="option" aria-selected={index === selected}
            onPointerDown={(event) => event.preventDefault()} onMouseMove={() => index !== active && dropdown.setActive(index)} onClick={() => dropdown.pick(index)}
            className={cn('flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md px-3', index === active && 'bg-brand-50 text-brand-700',
              index === selected && 'font-medium', choice.value === '' && 'text-muted')}>
            <span className="min-w-0 wrap-anywhere">{choice.label}</span>
            <Check aria-hidden className={cn('size-4 shrink-0 text-brand-600', index !== selected && 'invisible')} />
          </li>
        ))}
      </ul>
    </>
  );
}
