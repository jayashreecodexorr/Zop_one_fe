import { notify } from '@/shared/utils/notify';
import { useLoginMutation } from '../auth.api';
import { DEMO_LOGINS, DEMO_PASSWORD } from '../auth.constants';
import { useEnterApp } from '../hooks/use-enter-app';

/** One click signs in with the role's demo account of the mock API and opens its home. */
export function DemoAccountList() {
  const [login, { isLoading }] = useLoginMutation();
  const enterApp = useEnterApp();

  const signIn = async (email: string) => {
    const { data, error } = await login({ email, password: DEMO_PASSWORD });
    if (!data) return notify.error(error?.message);
    await enterApp();
  };

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {DEMO_LOGINS.map(({ role, email }) => (
        <button
          key={email}
          type="button"
          disabled={isLoading}
          onClick={() => void signIn(email)}
          className="border-line hover:border-primary hover:text-primary rounded-lg border bg-white px-3 py-1.5 text-xs font-semibold transition-colors"
        >
          {role}
        </button>
      ))}
    </div>
  );
}
