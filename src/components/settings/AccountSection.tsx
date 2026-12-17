import { Cloud } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCloud } from '@/store/cloud';
import { Section } from './Section';

export function AccountSection() {
  const { status, account } = useCloud();
  if (status === 'disabled') return null;
  return (
    <Section
      title="Account"
      description={
        account
          ? `Signed in as ${account.displayName}.`
          : 'Sign in to back up and sync across devices.'
      }
    >
      <Link
        to="/account"
        className="inline-flex h-9 items-center gap-2 rounded-input border border-border px-3.5 text-sm hover:bg-elevated"
      >
        <Cloud className="h-4 w-4" aria-hidden />{' '}
        {account ? 'Manage account' : 'Sign in or create account'}
      </Link>
    </Section>
  );
}
