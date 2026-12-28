import type { FormRequestDetail, WebsiteSite } from '@/modules/integrations';

/** Empty at first, as Website forms starts not connected; Add website fills it. */
export const WEBSITE_SITES: WebsiteSite[] = [];

/** Forms the websites sent, newest first; Send test adds one. */
export const FORM_REQUESTS: FormRequestDetail[] = [];
