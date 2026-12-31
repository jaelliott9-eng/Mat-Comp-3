import { useRef, useState } from 'react';
import { Copy, Delete, Fingerprint, LockKeyhole, ShieldCheck } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { buildBiometricComposeKt } from '../utils/studioSpringAndSuite';

interface BiometricPinThemerSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

const PIN_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'FP', '0', 'DEL'];

export function BiometricPinThemerSection({
  scheme,
  onTriggerSnackbar,
}: BiometricPinThemerSectionProps) {
  const [pin, setPin] = useState('');
  const [status, setStatus] = useState<'locked' | 'unlocked' | 'error'>('locked');
  const [shaking, setShaking] = useState(false);
  const pinRef = useRef('');
  const statusRef = useRef<'locked' | 'unlocked' | 'error'>('locked');

  const commitPin = (nextPin: string) => {
    pinRef.current = nextPin;
    setPin(nextPin);
  };

  const commitStatus = (nextStatus: 'locked' | 'unlocked' | 'error') => {
    statusRef.current = nextStatus;
    setStatus(nextStatus);
  };

  const triggerError = () => {
    commitStatus('error');
    setShaking(true);
    setTimeout(() => setShaking(false), 450);
    setTimeout(() => {
      commitPin('');
      commitStatus('locked');
    }, 650);
  };

  const handleKey = (key: string) => {
    if (key === 'FP') {
      commitStatus('unlocked');
      commitPin('••••');
      onTriggerSnackbar('Biometric fingerprint verified');
      return;
    }
    if (key === 'DEL') {
      if (statusRef.current === 'unlocked') {
        commitPin('');
        commitStatus('locked');
        return;
      }
      commitPin(pinRef.current.slice(0, -1));
      return;
    }
    if (statusRef.current === 'unlocked' || statusRef.current === 'error') return;
    if (pinRef.current.length >= 4) return;
    const next = pinRef.current + key;
    commitPin(next);
    if (next.length === 4) {
      if (next === '0000') {
        triggerError();
        onTriggerSnackbar('Wrong PIN (0000 triggers error shake preview)');
      } else {
        commitStatus('unlocked');
        onTriggerSnackbar('PIN accepted');
      }
    }
  };

  const copyCompose = () => {
    const code = buildBiometricComposeKt('Verify Identity', 4);
    navigator.clipboard?.writeText(code).catch(() => {});
    onTriggerSnackbar('Copied BiometricPrompt snippet');
  };

  return (
    <section
      className="rounded-3xl p-5 sm:p-6 border m3-spring"
      style={{
        backgroundColor: scheme.surfaceContainerLow,
        borderColor: scheme.outlineVariant,
        color: scheme.onSurface,
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
          >
            <Fingerprint className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-semibold leading-tight">
              Biometric Prompt &amp; PIN Keypad Themer
            </h3>
            <p className="text-xs sm:text-sm" style={{ color: scheme.onSurfaceVariant }}>
              Try entering any 4 digits to unlock, enter <code>0000</code> for error shake, or tap the sensor icon.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={copyCompose}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium m3-spring-press cursor-pointer"
          style={{
            backgroundColor: scheme.primaryContainer,
            color: scheme.onPrimaryContainer,
          }}
        >
          <Copy className="w-3.5 h-3.5" />
          Copy Kotlin
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
        {/* Biometric Sheet */}
        <div
          className="rounded-[28px] p-5 border shadow-sm space-y-4 text-center"
          style={{
            backgroundColor: scheme.surfaceContainerHigh,
            borderColor: scheme.outlineVariant,
          }}
        >
          <div className="w-9 h-1 rounded-full mx-auto" style={{ backgroundColor: scheme.outlineVariant }} />
          <div>
            <h4 className="text-base font-semibold">Verify Identity</h4>
            <p className="text-xs mt-1" style={{ color: scheme.onSurfaceVariant }}>
              Confirm to export signing credentials
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleKey('FP')}
            className="mx-auto w-20 h-20 rounded-full flex items-center justify-center m3-spring-press cursor-pointer border-2"
            style={{
              backgroundColor:
                status === 'unlocked' ? scheme.primaryContainer : scheme.surface,
              borderColor:
                status === 'error'
                  ? scheme.error
                  : status === 'unlocked'
                    ? scheme.primary
                    : scheme.outlineVariant,
              color:
                status === 'error'
                  ? scheme.error
                  : status === 'unlocked'
                    ? scheme.onPrimaryContainer
                    : scheme.primary,
            }}
            aria-label="Simulate fingerprint verification"
          >
            {status === 'unlocked' ? (
              <ShieldCheck className="w-9 h-9" />
            ) : (
              <Fingerprint className="w-9 h-9" />
            )}
          </button>
          <div
            className="text-xs font-medium"
            style={{
              color:
                status === 'error'
                  ? scheme.error
                  : status === 'unlocked'
                    ? scheme.primary
                    : scheme.onSurfaceVariant,
            }}
          >
            {status === 'unlocked'
              ? 'Verified'
              : status === 'error'
                ? 'Not recognized — try again'
                : 'Touch the fingerprint sensor'}
          </div>
          <div className="flex justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                commitPin('');
                commitStatus('locked');
              }}
              className="px-4 py-1.5 rounded-full text-xs font-medium border cursor-pointer m3-spring-press"
              style={{
                borderColor: scheme.outline,
                color: scheme.onSurface,
              }}
            >
              Reset
            </button>
            <button
              type="button"
              onClick={triggerError}
              className="px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer m3-spring-press"
              style={{
                backgroundColor: scheme.errorContainer,
                color: scheme.onErrorContainer,
              }}
            >
              Test Error
            </button>
          </div>
        </div>

        {/* PIN Keypad */}
        <div
          className="rounded-[28px] p-5 border shadow-sm max-w-[290px] w-full mx-auto"
          style={{
            backgroundColor: scheme.surface,
            borderColor: scheme.outlineVariant,
          }}
        >
          <div className="flex items-center justify-center gap-1.5 text-xs font-medium mb-3" style={{ color: scheme.onSurfaceVariant }}>
            <LockKeyhole className="w-3.5 h-3.5" />
            Enter 4-digit PIN
          </div>

          <div
            className={`flex justify-center gap-3 mb-5 transition-transform duration-150 ${
              shaking ? 'translate-x-2' : ''
            }`}
          >
            {[0, 1, 2, 3].map((idx) => {
              const filled = idx < pin.length;
              return (
                <span
                  key={idx}
                  className="w-3.5 h-3.5 rounded-full border-2 m3-spring"
                  style={{
                    borderColor:
                      status === 'error'
                        ? scheme.error
                        : filled
                          ? scheme.primary
                          : scheme.outlineVariant,
                    backgroundColor:
                      status === 'error' && filled
                        ? scheme.error
                        : filled
                          ? scheme.primary
                          : 'transparent',
                  }}
                />
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {PIN_KEYS.map((key) => {
              const isAction = key === 'FP' || key === 'DEL';
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleKey(key)}
                  className="h-12 rounded-full flex items-center justify-center text-base font-semibold m3-spring-press cursor-pointer"
                  style={{
                    backgroundColor: isAction ? 'transparent' : scheme.surfaceContainerHigh,
                    color: key === 'FP' ? scheme.primary : scheme.onSurface,
                  }}
                  aria-label={key === 'FP' ? 'Use fingerprint' : key === 'DEL' ? 'Delete digit' : `Digit ${key}`}
                >
                  {key === 'FP' ? (
                    <Fingerprint className="w-5 h-5" />
                  ) : key === 'DEL' ? (
                    <Delete className="w-5 h-5" />
                  ) : (
                    key
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
