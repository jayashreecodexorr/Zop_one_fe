import type { LeadOption } from '@/modules/leads';

const FIRST = ['CA', 'US'];
const OTHERS =
  'AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CV CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB UY UZ VU VE VN YE ZM ZW'.split(
    ' ',
  );

const names = new Intl.DisplayNames('en', { type: 'region' });
const optionOf = (code: string): LeadOption => ({ code, label: names.of(code) ?? code });

/** Two-letter codes with their names, Canada and the United States first. */
export const COUNTRIES: LeadOption[] = [
  ...FIRST.map(optionOf),
  ...OTHERS.map(optionOf).sort((first, second) => first.label.localeCompare(second.label)),
];
