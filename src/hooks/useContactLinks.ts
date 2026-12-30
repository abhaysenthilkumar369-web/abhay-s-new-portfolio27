import { useEffect, useState } from 'react';

export type ContactChannelId = 'email' | 'whatsapp' | 'phone' | 'linkedin' | 'github';

export interface ContactChannel {
  id: ContactChannelId;
  ariaLabel: string;
  href: string;
  webComposeHref?: string;
  copyValue?: string;
  external: boolean;
}

export interface ContactFormConfig {
  title: string;
  description: string;
  url: string;
  embedUrl: string;
}

export interface ContactConfigResponse {
  form: ContactFormConfig | null;
  channels: ContactChannel[];
}

const DEFAULT_CONFIG_URL =
  import.meta.env.VITE_CONTACT_CONFIG_URL || '/api/contacts.json';

let cachedConfig: ContactConfigResponse | null = null;
let inflightRequest: Promise<ContactConfigResponse> | null = null;

function loadContactConfig(): Promise<ContactConfigResponse> {
  if (cachedConfig) {
    return Promise.resolve(cachedConfig);
  }
  if (inflightRequest) {
    return inflightRequest;
  }

  inflightRequest = fetch(DEFAULT_CONFIG_URL, {
    headers: { Accept: 'application/json' },
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Failed to load contact config: ${response.status}`);
      }
      return response.json() as Promise<Partial<ContactConfigResponse>>;
    })
    .then((payload) => {
      const normalized: ContactConfigResponse = {
        form: payload.form ?? null,
        channels: Array.isArray(payload.channels) ? payload.channels : [],
      };
      cachedConfig = normalized;
      return normalized;
    })
    .catch(() => ({ form: null, channels: [] }))
    .finally(() => {
      inflightRequest = null;
    });

  return inflightRequest;
}

export function useContactLinks() {
  const [config, setConfig] = useState<ContactConfigResponse>(
    cachedConfig ?? { form: null, channels: [] },
  );

  useEffect(() => {
    if (cachedConfig) return;
    let active = true;
    loadContactConfig().then((data) => {
      if (active) setConfig(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return config;
}
