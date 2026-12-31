import { useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Copy, KeyRound } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface FormOtpWizardSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

export function FormOtpWizardSection({
  scheme,
  onTriggerSnackbar,
}: FormOtpWizardSectionProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('dev@materialstudio.app');
  const [otp, setOtp] = useState(['4', '8', '2', '', '', '']);
  const [copied, setCopied] = useState(false);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const isOtpComplete = otp.every((d) => /^\d$/.test(d));

  const handleOtpChange = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1);
    setOtp((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, key: string) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const composeCode = useMemo(() => {
    return `@Composable
fun OtpSixDigitField(
    code: String,
    isError: Boolean,
    onCodeChange: (String) -> Unit,
) {
    BasicTextField(
        value = code,
        onValueChange = { if (it.length <= 6 && it.all(Char::isDigit)) onCodeChange(it) },
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword),
        decorationBox = {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                repeat(6) { index ->
                    val char = code.getOrNull(index)?.toString().orEmpty()
                    val focused = index == code.length
                    Surface(
                        modifier = Modifier.size(width = 44.dp, height = 52.dp),
                        shape = MaterialTheme.shapes.medium,
                        border = BorderStroke(
                            width = if (focused) 2.dp else 1.dp,
                            color = when {
                                isError -> MaterialTheme.colorScheme.error
                                focused -> MaterialTheme.colorScheme.primary
                                else -> MaterialTheme.colorScheme.outlineVariant
                            }
                        ),
                        color = MaterialTheme.colorScheme.surfaceContainerLowest,
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(char, style = MaterialTheme.typography.titleLarge)
                        }
                    }
                }
            }
        }
    )
}`;
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeCode);
    } catch {
      // ignore
    }
    setCopied(true);
    onTriggerSnackbar('Copied Compose OTP & validation snippet');
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Form Validation, OTP &amp; Wizard Suite
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Live error/success text field states, 6-digit OTP verification cells, and a multi-step progress stepper.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="m3-spring-fast m3-spring-press inline-flex items-center gap-1 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          Copy
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div
          className="lg:col-span-6 p-4 rounded-2xl border border-black/10 dark:border-white/10 space-y-4"
          style={{ backgroundColor: scheme.surfaceContainerLow, color: scheme.onSurface }}
        >
          {/* Multi-step Progress Stepper */}
          <div className="flex items-center gap-2">
            {([
              { id: 1, label: 'Account' },
              { id: 2, label: 'Verify' },
              { id: 3, label: 'Ready' },
            ] as const).map((item, idx) => {
              const active = step === item.id;
              const done = step > item.id;
              return (
                <div key={item.id} className="flex items-center gap-2 flex-1">
                  <button
                    type="button"
                    onClick={() => setStep(item.id)}
                    className="m3-spring-fast inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span
                      className="w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center"
                      style={{
                        backgroundColor:
                          active || done ? scheme.primary : scheme.surfaceContainerHighest,
                        color: active || done ? scheme.onPrimary : scheme.onSurfaceVariant,
                      }}
                    >
                      {done ? <Check className="w-3.5 h-3.5" /> : item.id}
                    </span>
                    <span className={`text-xs ${active ? 'font-semibold' : 'opacity-70'}`}>
                      {item.label}
                    </span>
                  </button>
                  {idx < 2 && (
                    <div
                      className="h-[2px] flex-1 rounded-full m3-spring"
                      style={{
                        backgroundColor: done ? scheme.primary : scheme.outlineVariant,
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Validated Email Field */}
          <div className="space-y-1.5">
            <label htmlFor="otp-email-preview" className="text-[11px] font-semibold opacity-80">
              Work Email
            </label>
            <div
              className="flex items-center gap-2 h-11 px-3 rounded-xl border-2 m3-spring-fast"
              style={{
                backgroundColor: scheme.surfaceContainerLowest,
                borderColor: !email
                  ? scheme.outlineVariant
                  : isEmailValid
                    ? scheme.primary
                    : scheme.error,
              }}
            >
              <input
                id="otp-email-preview"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-transparent text-xs outline-none"
                placeholder="name@company.com"
              />
              {isEmailValid ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: scheme.primary }} />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" style={{ color: scheme.error }} />
              )}
            </div>
            <p
              className="text-[11px]"
              style={{ color: isEmailValid ? scheme.primary : scheme.error }}
            >
              {isEmailValid
                ? 'Valid format — verification code ready.'
                : 'Enter a valid email address to continue.'}
            </p>
          </div>

          {/* 6-Digit OTP Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold opacity-80">6-Digit Verification Code</span>
              <span className="font-mono opacity-70">{otp.filter(Boolean).length}/6</span>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    otpRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  aria-label={`OTP digit ${index + 1}`}
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(index, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(index, e.key)}
                  className="h-12 text-center text-base font-bold font-mono rounded-xl border-2 outline-none m3-spring-fast"
                  style={{
                    backgroundColor: scheme.surfaceContainerLowest,
                    borderColor: digit ? scheme.primary : scheme.outlineVariant,
                    color: scheme.onSurface,
                  }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => {
                setOtp(['4', '8', '2', '9', '1', '5']);
                setStep(3);
                onTriggerSnackbar('Filled demo OTP & verified');
              }}
              className="text-[11px] font-medium underline cursor-pointer opacity-80 hover:opacity-100"
            >
              Auto-fill demo code
            </button>
            <button
              type="button"
              onClick={() => {
                if (isEmailValid && isOtpComplete) {
                  setStep(3);
                  onTriggerSnackbar('Verification complete');
                } else {
                  setStep(2);
                  onTriggerSnackbar('Enter all 6 digits to verify');
                }
              }}
              className="m3-spring-fast m3-spring-press px-4 h-9 rounded-xl text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor:
                  isEmailValid && isOtpComplete ? scheme.primary : scheme.secondaryContainer,
                color:
                  isEmailValid && isOtpComplete ? scheme.onPrimary : scheme.onSecondaryContainer,
              }}
            >
              {step === 3 && isOtpComplete ? 'Verified' : 'Continue'}
            </button>
          </div>
        </div>

        <pre className="lg:col-span-6 p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono overflow-x-auto max-h-80">
          <code>{composeCode}</code>
        </pre>
      </div>
    </section>
  );
}
