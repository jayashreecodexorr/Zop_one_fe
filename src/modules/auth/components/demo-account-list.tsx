import { useState } from 'react';
import { notify } from '@/shared/utils/notify';
import { useLoginMutation } from '../auth.api';
import { AUTH_TEXT } from '../auth.constants';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '../demo-accounts.constants';
import { useEnterApp } from '../hooks/use-enter-app';

/** Only on the static demo: one click logs in with the account of a role. */
export function DemoAccountList() {
  const [login] = useLoginMutation();
  const [isBusy, setIsBusy] = useState(false);
  const enterApp = useEnterApp();

  const signIn = async (email: string) => {
    setIsBusy(true);
    const { data, error } = await login({ email, password: DEMO_PASSWORD });
    if (data && (await enterApp())) return;
    if (error) notify.error(error.message);
    setIsBusy(false);
  };

  return (
    <div className="border-line rounded-xl border border-dashed bg-white p-3">
      <p className="text-muted pb-2 text-xs font-semibold">{AUTH_TEXT.DEMO}</p>
      <div className="flex flex-wrap justify-center gap-2">
        {DEMO_ACCOUNTS.map(({ role, email }) => (
          <button
            key={email}
            type="button"
            disabled={isBusy}
            onClick={() => void signIn(email)}
            className="border-line hover:border-primary hover:text-primary rounded-lg border bg-white px-3 py-1.5 text-xs font-semibold transition-colors"
          >
            {role}
          </button>
        ))}
      </div>
    </div>
  );
}
