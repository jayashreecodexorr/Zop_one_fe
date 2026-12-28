import { http } from 'msw';
import type { ConnectDto, ConnectOption, UpdateIntegrationArgs } from '@/modules/integrations';
import { CONNECT_OPTIONS, INTEGRATIONS } from '../data/integrations.data';
import { crmUserOf } from '../data/users.data';
import { apiUrl, failure, notFound, success } from '../mock-utils';
import type { KeyParams } from '../mocks.types';

const findIntegration = (key: string) => INTEGRATIONS.find((item) => item.key === key);

/** Gmail belongs to each user: the demo's Google login is the signed-in user. */
const optionsOf = (key: string, request: Request): ConnectOption[] | undefined => {
  if (key === 'gmail') {
    const { email, name } = crmUserOf(request);
    return [{ id: email, name: email, detail: name }];
  }
  return key === 'meta_lead_ads' || key === 'whatsapp' ? CONNECT_OPTIONS[key] : undefined;
};

export const integrationsHandlers = [
  http.get<never>(apiUrl('/integrations'), () => success(INTEGRATIONS)),
  http.patch<KeyParams, Pick<UpdateIntegrationArgs, 'is_enabled'>>(
    apiUrl('/integrations/:key'),
    async ({ params, request }) => {
      const integration = findIntegration(params.key);
      if (!integration) return notFound();
      if (integration.status !== 'connected') {
        return failure('INVALID_STATE', 'Connect the account before turning it on');
      }
      integration.is_enabled = (await request.json()).is_enabled;
      return success(integration, 'Updated successfully');
    },
  ),
  // The real backend answers with the provider's sign-in page; the demo skips it and comes straight back
  http.get<KeyParams>(apiUrl('/integrations/:key/connect-url'), ({ params, request }) => {
    if (!optionsOf(params.key, request)) return notFound();
    return success({ url: `/integrations/${params.key.replaceAll('_', '-')}?connect=choose` });
  }),
  http.get<KeyParams>(apiUrl('/integrations/:key/options'), ({ params, request }) => {
    const options = optionsOf(params.key, request);
    return options ? success(options) : notFound();
  }),
  http.post<KeyParams, ConnectDto>(
    apiUrl('/integrations/:key/connect'),
    async ({ params, request }) => {
      const integration = findIntegration(params.key);
      if (!integration) return notFound();
      const dto = await request.json();
      const account =
        'option_id' in dto
          ? optionsOf(params.key, request)?.find(({ id }) => id === dto.option_id)?.name
          : dto.account.trim();
      if (!account) return failure('VALIDATION_FAILED');
      Object.assign(integration, { account, status: 'connected', is_enabled: true, error: null });
      return success(integration, 'Connected');
    },
  ),
  http.post<KeyParams>(apiUrl('/integrations/:key/disconnect'), ({ params }) => {
    const integration = findIntegration(params.key);
    if (!integration) return notFound();
    if (integration.key === 'partner_api') {
      return failure('INVALID_STATE', 'Revoke the API keys of ZOP DMS instead');
    }
    Object.assign(integration, { account: null, status: 'not_connected', is_enabled: false });
    return success(integration, 'Disconnected');
  }),
];
