import { numberOf, textOf } from '@/shared/utils/display-value';
import { VALIDATION_TEXT } from '@/shared/constants/validation.constants';
import { CREDIT_ERRORS, NO_EMPLOYER } from './applicant-form.constants';
import type {
  ApplicantAddress,
  CreditApplicant,
  Employment,
  HomeDto,
  JobDto,
  PlaceDto,
} from './credit.types';
import type {
  AddressForm,
  ApplicantErrors,
  DurationForm,
  FormRow,
  JobForm,
  PlaceForm,
} from './components/applicant-form.types';

const MONTHS_IN_YEAR = 12;
const PHONE_DIGITS = 10;
const POSTAL_CODE_PATTERN = /^[A-Z]\d[A-Z]\s?\d[A-Z]\d$/i;
const CANADA = 'CA';

export const durationOf = (months: number | null): DurationForm =>
  months === null
    ? { years: '', months: '' }
    : {
        years: textOf(Math.floor(months / MONTHS_IN_YEAR)),
        months: textOf(months % MONTHS_IN_YEAR),
      };

/** Years and months as total months; null while both are empty. */
export const monthsOf = ({ years, months }: DurationForm): number | null =>
  years || months ? Number(years) * MONTHS_IN_YEAR + Number(months) : null;

const NEW_PLACE: PlaceForm = {
  country_code: CANADA,
  street_address: '',
  unit_number: '',
  city: '',
  province: '',
  postal_code: '',
};

export const newAddress = (type: AddressForm['address_type']): AddressForm => ({
  key: crypto.randomUUID(),
  address_type: type,
  ...NEW_PLACE,
  housing_status: '',
  landlord_name: '',
  monthly_housing_payment: '',
  ...durationOf(null),
});

export const newJob = (period: JobForm['period']): JobForm => ({
  key: crypto.randomUUID(),
  period,
  employment_type: '',
  employer_name: '',
  occupation: '',
  employer_phone: '',
  ...NEW_PLACE,
  ...durationOf(null),
});

const placeOf = (address: ApplicantAddress): PlaceForm => ({
  country_code: address.country_code ?? CANADA,
  street_address: address.street_address,
  unit_number: address.unit_number ?? '',
  city: address.city,
  province: address.province ?? '',
  postal_code: address.postal_code ?? '',
});

/** "l6p1a2" as "L6P 1A2". */
const canadianCode = (text: string): string | null => {
  const code = text.replace(/\s/g, '').toUpperCase();
  return code ? `${code.slice(0, 3)} ${code.slice(3)}` : null;
};

/** Canada keeps its postal codes in capitals; other countries keep what was typed. */
const placeBodyOf = (form: PlaceForm): PlaceDto => ({
  country_code: form.country_code,
  street_address: form.street_address.trim(),
  unit_number: form.unit_number.trim() || null,
  city: form.city.trim(),
  province: form.province.trim() || null,
  postal_code:
    form.country_code === CANADA ? canadianCode(form.postal_code) : form.postal_code.trim() || null,
});

export const isCanada = ({ country_code: code }: Pick<PlaceForm, 'country_code'>): boolean =>
  code === CANADA;

const hasPlace = (form: PlaceForm): boolean =>
  [form.street_address, form.unit_number, form.city, form.province, form.postal_code].some(
    (text) => text.trim() !== '',
  );

const addressFormOf = (address: ApplicantAddress): AddressForm[] =>
  // The address of an employer belongs to its job
  address.address_type === 'employer'
    ? []
    : [
        {
          key: address.id,
          address_type: address.address_type,
          ...placeOf(address),
          housing_status: address.housing_status ?? '',
          landlord_name: address.landlord_name ?? '',
          monthly_housing_payment: textOf(address.monthly_housing_payment ?? null),
          ...durationOf(address.duration_months),
        },
      ];

const jobFormOf = (job: Employment, addresses: ApplicantAddress[]): JobForm => {
  const address = addresses.find(({ id }) => id === job.address_id);
  return {
    key: job.id,
    period: job.period,
    employment_type: job.employment_type,
    employer_name: job.employer_name ?? '',
    occupation: job.occupation ?? '',
    employer_phone: job.employer_phone ?? '',
    ...(address ? placeOf(address) : NEW_PLACE),
    ...durationOf(job.duration_months),
  };
};

export const homesOf = ({ addresses }: CreditApplicant): AddressForm[] =>
  addresses.flatMap(addressFormOf);

export const jobsOf = ({ employment, addresses }: CreditApplicant): JobForm[] =>
  employment.map((job) => jobFormOf(job, addresses));

/** The rows with the changed one in its place, or a new one at the end. */
export const withRow = <T extends FormRow>(rows: T[], row: T): T[] =>
  rows.some(({ key }) => key === row.key)
    ? rows.map((item) => (item.key === row.key ? row : item))
    : [...rows, row];

export const digitsOf = (text: string): string => text.replace(/\D/g, '');

export const needed = (value: string) => (value.trim() ? undefined : VALIDATION_TEXT.REQUIRED);

/** Leaves out the fields without a message. */
export const onlyErrors = (errors: ApplicantErrors): ApplicantErrors =>
  Object.fromEntries(Object.entries(errors).filter(([, message]) => message));

export const durationError = ({ months }: DurationForm) =>
  Number(months) >= MONTHS_IN_YEAR ? CREDIT_ERRORS.MONTHS : undefined;

const placeErrors = (form: PlaceForm): ApplicantErrors => ({
  street_address: needed(form.street_address),
  city: needed(form.city),
  province: isCanada(form) ? needed(form.province) : undefined,
  postal_code:
    isCanada(form) && !POSTAL_CODE_PATTERN.test(form.postal_code.trim())
      ? CREDIT_ERRORS.POSTAL_CODE
      : undefined,
});

export const addressErrors = (row: AddressForm): ApplicantErrors =>
  onlyErrors({
    ...placeErrors(row),
    years: monthsOf(row) === null ? VALIDATION_TEXT.REQUIRED : undefined,
    months: durationError(row),
    housing_status: row.address_type === 'current_home' ? needed(row.housing_status) : undefined,
  });

export const jobErrors = (row: JobForm): ApplicantErrors => {
  const needsEmployer = !row.employment_type || !NO_EMPLOYER.includes(row.employment_type);
  const isPhone = !row.employer_phone || digitsOf(row.employer_phone).length >= PHONE_DIGITS;
  return onlyErrors({
    // The address of an employer may stay empty; once started it must be whole
    ...(hasPlace(row) && placeErrors(row)),
    employment_type: needed(row.employment_type),
    employer_name: needsEmployer ? needed(row.employer_name) : undefined,
    employer_phone: isPhone ? undefined : VALIDATION_TEXT.PHONE,
    months: durationError(row),
  });
};

/** Every home, ready to save: the backend replaces the whole list. */
export const homesBodyOf = (rows: AddressForm[]): HomeDto[] =>
  rows.map((row) => ({
    address_type: row.address_type,
    duration_months: monthsOf(row) ?? 0,
    housing_status: row.housing_status || null,
    landlord_name: row.landlord_name.trim() || null,
    monthly_housing_payment: numberOf(row.monthly_housing_payment),
    place: placeBodyOf(row),
  }));

/** Every job, ready to save: the backend replaces the whole list. */
export const jobsBodyOf = (rows: JobForm[]): JobDto[] =>
  rows.flatMap(({ employment_type: type, ...row }) =>
    type
      ? [
          {
            period: row.period,
            employment_type: type,
            employer_name: row.employer_name.trim() || null,
            occupation: row.occupation.trim() || null,
            employer_phone: row.employer_phone.trim() || null,
            employer_address: hasPlace(row) ? placeBodyOf(row) : null,
            duration_months: monthsOf(row),
          },
        ]
      : [],
  );
