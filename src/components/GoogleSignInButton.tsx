import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, ShieldAlert } from 'lucide-react';
import {
  decodeAndValidateGoogleJwt,
  type GoogleJwtPayload,
} from '../utils/auth';

const GSI_SCRIPT_ID = 'google-identity-services-script';
const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

interface GoogleSignInButtonProps {
  theme: 'light' | 'dark';
  onVerified: (payload: GoogleJwtPayload) => void;
  onError: (message: string) => void;
}

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  theme,
  onVerified,
  onError,
}) => {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() ?? '';
  const isConfigured =
    Boolean(clientId) &&
    !clientId.includes('your-google-oauth-client-id') &&
    clientId.endsWith('.apps.googleusercontent.com');

  const btnContainerRef = useRef<HTMLDivElement>(null);
  const [scriptError, setScriptError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const onVerifiedRef = useRef(onVerified);
  const onErrorRef = useRef(onError);
  onVerifiedRef.current = onVerified;
  onErrorRef.current = onError;

  useEffect(() => {
    if (!isConfigured) return;

    let cancelled = false;

    const initGoogleButton = () => {
      if (cancelled || !btnContainerRef.current || !window.google?.accounts?.id) return;
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          auto_select: false,
          cancel_on_tap_outside: true,
          callback: (response) => {
            const result = decodeAndValidateGoogleJwt(response.credential, clientId);
            if (!result.ok) {
              onErrorRef.current(result.error);
              return;
            }
            onVerifiedRef.current(result.payload);
          },
        });

        btnContainerRef.current.innerHTML = '';
        const containerWidth = Math.min(360, Math.max(240, btnContainerRef.current.offsetWidth || 320));
        window.google.accounts.id.renderButton(btnContainerRef.current, {
          type: 'standard',
          theme: theme === 'dark' ? 'filled_black' : 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          width: containerWidth,
          logo_alignment: 'left',
        });
        setReady(true);
        setScriptError(null);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Failed to initialize Google Sign-In.';
        setScriptError(msg);
      }
    };

    const existing = document.getElementById(GSI_SCRIPT_ID) as HTMLScriptElement | null;
    if (window.google?.accounts?.id) {
      initGoogleButton();
    } else if (existing) {
      existing.addEventListener('load', initGoogleButton);
      existing.addEventListener('error', () => {
        if (!cancelled) {
          setScriptError('Could not load Google Sign-In script. Check your network connection.');
        }
      });
    } else {
      const script = document.createElement('script');
      script.id = GSI_SCRIPT_ID;
      script.src = GSI_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      script.onload = initGoogleButton;
      script.onerror = () => {
        if (!cancelled) {
          setScriptError('Could not load Google Sign-In script. Check your network connection.');
        }
      };
      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;
    };
  }, [clientId, isConfigured, theme]);

  if (!isConfigured) {
    return (
      <div className="rounded-[10px] border border-dashed border-[var(--border-color)] bg-[var(--bg-elevated)]/60 p-3.5 text-left">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
          <div className="space-y-1 text-[12px] text-[var(--text-secondary)]">
            <p className="font-semibold text-[var(--text-primary)]">
              Google Sign-In not configured
            </p>
            <p>
              Real Google OAuth verification requires a Google Cloud Web Client ID. Create a{' '}
              <code className="rounded bg-[var(--bg-card)] px-1 py-0.5 text-[11px] font-mono text-[var(--text-primary)]">
                .env
              </code>{' '}
              file with{' '}
              <code className="rounded bg-[var(--bg-card)] px-1 py-0.5 text-[11px] font-mono text-[var(--text-primary)]">
                VITE_GOOGLE_CLIENT_ID
              </code>{' '}
              (see{' '}
              <code className="rounded bg-[var(--bg-card)] px-1 py-0.5 text-[11px] font-mono text-[var(--text-primary)]">
                .env.example
              </code>
              ) and restart the server.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div
        ref={btnContainerRef}
        className="flex min-h-[44px] w-full items-center justify-center"
      />
      {!ready && !scriptError && (
        <p className="text-center text-[11.5px] text-[var(--text-muted)]">
          Loading Google Sign-In...
        </p>
      )}
      {scriptError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[9px] border border-[#EF4444]/30 bg-[var(--danger-bg)] px-3 py-2 text-[12px] text-[#EF4444]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{scriptError}</span>
        </div>
      )}
    </div>
  );
};
