import type { ChangeEvent } from 'react';

/** Returns the error text, or undefined when the value is fine. */
export type Rule = (value: string) => string | undefined;

/** A rule that may also look at the other fields, for example to compare two passwords. */
type FormRule<T> = (value: string, values: T) => string | undefined;

export type FormRules<T> = Partial<Record<keyof T, FormRule<T>>>;

/** Props that connect a TextField to a form. */
export interface FormField {
  value: string;
  error: string | undefined;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export interface FormErrorProps {
  message: string | undefined;
}

/** An element the user types text in. */
export type TextInput = HTMLInputElement | HTMLTextAreaElement;

/** digits: a whole number; decimal: with one point; tel: a phone number. */
export type InputKind = 'text' | 'tel' | 'digits' | 'decimal';
