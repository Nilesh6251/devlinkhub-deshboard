import React from 'react';
import { cn } from '@/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        'h-11 w-full rounded-[12px] border border-black/12 bg-white px-3.5 text-[14px] text-[#0A0A0A] placeholder:text-[#6B7289] transition-colors focus:border-[#0A0A0A] focus:outline-none focus:ring-[3px] focus:ring-black/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-[#141416] dark:text-white dark:focus:border-white/40 dark:focus:ring-white/15',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'min-h-[88px] w-full rounded-[12px] border border-black/12 bg-white px-3.5 py-2.5 text-[14px] text-[#0A0A0A] placeholder:text-[#6B7289] transition-colors focus:border-[#0A0A0A] focus:outline-none focus:ring-[3px] focus:ring-black/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-[#141416] dark:text-white dark:focus:border-white/40 dark:focus:ring-white/15',
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = 'Textarea';

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        'h-10 w-full rounded-[12px] border border-black/12 bg-white px-3 text-[13.5px] text-[#0A0A0A] transition-colors focus:border-[#0A0A0A] focus:outline-none focus:ring-[3px] focus:ring-black/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-[#141416] dark:text-white dark:focus:border-white/40 dark:focus:ring-white/15',
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = 'Select';

export type CheckboxProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>;

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      type="checkbox"
      className={cn(
        'h-4 w-4 rounded border border-black/25 accent-[#0A0A0A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:accent-white',
        className
      )}
      {...props}
    />
  )
);
Checkbox.displayName = 'Checkbox';
