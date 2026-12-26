import { UserRound } from 'lucide-react';
import type { ClientInfo } from '../types/invoice';
import { Field } from './ui/Field';
import { getInputClasses } from './ui/inputStyles';
import { SectionCard } from './ui/SectionCard';

interface ClientDetailsProps {
  client: ClientInfo;
  onChange: (updated: ClientInfo) => void;
  fieldErrors: Record<string, string>;
  showErrors: boolean;
}

export function ClientDetails({
  client,
  onChange,
  fieldErrors,
  showErrors,
}: ClientDetailsProps) {
  const updateField = <K extends keyof ClientInfo>(key: K, value: ClientInfo[K]) => {
    onChange({ ...client, [key]: value });
  };

  return (
    <SectionCard
      id="section-client"
      title="Bill To"
      description="Customer and billing recipient information"
      icon={<UserRound className="h-4 w-4" />}
    >
      <div className="space-y-4">
        <Field
          label="Customer Name"
          htmlFor="client-name"
          required
          error={showErrors ? fieldErrors['client.name'] : undefined}
        >
          <input
            id="client-name"
            type="text"
            value={client.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="e.g., Northstar Ventures Inc."
            className={getInputClasses(showErrors && Boolean(fieldErrors['client.name']))}
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Email" htmlFor="client-email">
            <input
              id="client-email"
              type="email"
              value={client.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="accounts@client.com"
              className={getInputClasses()}
            />
          </Field>

          <Field label="Phone Number" htmlFor="client-phone">
            <input
              id="client-phone"
              type="tel"
              value={client.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="+1 (212) 555-0148"
              className={getInputClasses()}
            />
          </Field>
        </div>

        <Field label="Billing Address" htmlFor="client-address">
          <textarea
            id="client-address"
            rows={3}
            value={client.address}
            onChange={(e) => updateField('address', e.target.value)}
            placeholder={'350 Hudson Street, 8th Floor\nNew York, NY 10014'}
            className={`${getInputClasses()} resize-none leading-relaxed`}
          />
        </Field>
      </div>
    </SectionCard>
  );
}
