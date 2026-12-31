import { useState } from 'react';
import {
  Calculator,
  Delete,
  Phone,
  PhoneCall,
  PhoneOff,
  UserRound,
} from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { evaluateSimpleCalc } from '../utils/studioSpringAndSuite';

interface CalculatorDialerLabSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

const CALC_BUTTONS: { label: string; value: string; role: 'op' | 'fn' | 'num' | 'eq' }[] = [
  { label: 'AC', value: 'AC', role: 'fn' },
  { label: '⌫', value: 'DEL', role: 'fn' },
  { label: '÷', value: '/', role: 'op' },
  { label: '×', value: '*', role: 'op' },
  { label: '7', value: '7', role: 'num' },
  { label: '8', value: '8', role: 'num' },
  { label: '9', value: '9', role: 'num' },
  { label: '−', value: '-', role: 'op' },
  { label: '4', value: '4', role: 'num' },
  { label: '5', value: '5', role: 'num' },
  { label: '6', value: '6', role: 'num' },
  { label: '+', value: '+', role: 'op' },
  { label: '1', value: '1', role: 'num' },
  { label: '2', value: '2', role: 'num' },
  { label: '3', value: '3', role: 'num' },
  { label: '=', value: '=', role: 'eq' },
  { label: '0', value: '0', role: 'num' },
  { label: '.', value: '.', role: 'num' },
];

const DIALER_KEYS = [
  { digit: '1', letters: '' },
  { digit: '2', letters: 'ABC' },
  { digit: '3', letters: 'DEF' },
  { digit: '4', letters: 'GHI' },
  { digit: '5', letters: 'JKL' },
  { digit: '6', letters: 'MNO' },
  { digit: '7', letters: 'PQRS' },
  { digit: '8', letters: 'TUV' },
  { digit: '9', letters: 'WXYZ' },
  { digit: '*', letters: '' },
  { digit: '0', letters: '+' },
  { digit: '#', letters: '' },
];

export function CalculatorDialerLabSection({
  scheme,
  onTriggerSnackbar,
}: CalculatorDialerLabSectionProps) {
  const [mode, setMode] = useState<'calc' | 'dialer'>('calc');
  const [expr, setExpr] = useState('128+42*2');
  const [result, setResult] = useState(() => evaluateSimpleCalc('128+42*2'));
  const [dialNumber, setDialNumber] = useState('(415) 555-0194');
  const [calling, setCalling] = useState(false);

  const handleCalcPress = (value: string) => {
    if (value === 'AC') {
      setExpr('');
      setResult('0');
      return;
    }
    if (value === 'DEL') {
      const next = expr.slice(0, -1);
      setExpr(next);
      setResult(next ? evaluateSimpleCalc(next) : '0');
      return;
    }
    if (value === '=') {
      const out = evaluateSimpleCalc(expr);
      setResult(out);
      if (out !== 'Error') {
        setExpr(out);
      }
      return;
    }
    const next = expr === '0' && /\d/.test(value) ? value : expr + value;
    setExpr(next);
    if (/[0-9]$/.test(next)) {
      setResult(evaluateSimpleCalc(next));
    }
  };

  const handleDialDigit = (digit: string) => {
    setDialNumber((prev) => (prev.length < 18 ? prev + digit : prev));
  };

  const toggleCall = () => {
    if (calling) {
      setCalling(false);
      onTriggerSnackbar('Call ended');
    } else {
      setCalling(true);
      onTriggerSnackbar(`Dialing ${dialNumber || 'unknown'}...`);
    }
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
            {mode === 'calc' ? <Calculator className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-semibold leading-tight">
              Calculator &amp; Phone Dialer Keypad Lab
            </h3>
            <p className="text-xs sm:text-sm" style={{ color: scheme.onSurfaceVariant }}>
              Test tonal key shapes, operator emphasis, and live keypad ergonomics.
            </p>
          </div>
        </div>

        <div
          className="inline-flex rounded-full p-1 border"
          style={{
            backgroundColor: scheme.surfaceContainer,
            borderColor: scheme.outlineVariant,
          }}
          role="tablist"
          aria-label="Keypad mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'calc'}
            onClick={() => setMode('calc')}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium m3-spring cursor-pointer"
            style={{
              backgroundColor: mode === 'calc' ? scheme.primary : 'transparent',
              color: mode === 'calc' ? scheme.onPrimary : scheme.onSurfaceVariant,
            }}
          >
            Calculator
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'dialer'}
            onClick={() => setMode('dialer')}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium m3-spring cursor-pointer"
            style={{
              backgroundColor: mode === 'dialer' ? scheme.primary : 'transparent',
              color: mode === 'dialer' ? scheme.onPrimary : scheme.onSurfaceVariant,
            }}
          >
            Phone Dialer
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <div
          className="mx-auto w-full max-w-[300px] rounded-[28px] p-4 border shadow-sm"
          style={{
            backgroundColor: scheme.surface,
            borderColor: scheme.outlineVariant,
          }}
        >
          {mode === 'calc' ? (
            <div>
              <div
                className="rounded-2xl px-4 py-4 mb-3 text-right min-h-[92px] flex flex-col justify-end"
                style={{ backgroundColor: scheme.surfaceContainerHigh }}
              >
                <div
                  className="text-sm font-mono truncate min-h-[20px]"
                  style={{ color: scheme.onSurfaceVariant }}
                >
                  {expr.replace(/\*/g, '×').replace(/\//g, '÷') || '0'}
                </div>
                <div
                  className="text-3xl font-semibold tracking-tight truncate"
                  style={{ color: scheme.onSurface }}
                  data-testid="calc-result"
                >
                  {result}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {CALC_BUTTONS.map((btn) => {
                  const isZero = btn.value === '0';
                  const isEq = btn.role === 'eq';
                  const bg =
                    btn.role === 'eq'
                      ? scheme.primary
                      : btn.role === 'op'
                        ? scheme.primaryContainer
                        : btn.role === 'fn'
                          ? scheme.tertiaryContainer
                          : scheme.surfaceContainerHigh;
                  const fg =
                    btn.role === 'eq'
                      ? scheme.onPrimary
                      : btn.role === 'op'
                        ? scheme.onPrimaryContainer
                        : btn.role === 'fn'
                          ? scheme.onTertiaryContainer
                          : scheme.onSurface;
                  return (
                    <button
                      key={btn.value}
                      type="button"
                      onClick={() => handleCalcPress(btn.value)}
                      className={`rounded-2xl font-semibold text-lg flex items-center justify-center m3-spring-press cursor-pointer ${
                        isZero ? 'col-span-2 h-12' : isEq ? 'row-span-2 h-full' : 'h-12'
                      }`}
                      style={{ backgroundColor: bg, color: fg }}
                    >
                      {btn.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              {calling ? (
                <div className="py-6 flex flex-col items-center text-center gap-4">
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center animate-pulse"
                    style={{
                      backgroundColor: scheme.secondaryContainer,
                      color: scheme.onSecondaryContainer,
                    }}
                  >
                    <UserRound className="w-10 h-10" />
                  </div>
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wider" style={{ color: scheme.primary }}>
                      Calling...
                    </div>
                    <div className="text-xl font-semibold mt-1" style={{ color: scheme.onSurface }}>
                      {dialNumber || 'Unknown'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={toggleCall}
                    className="mt-4 w-16 h-16 rounded-full flex items-center justify-center m3-spring-press cursor-pointer shadow-md"
                    style={{ backgroundColor: scheme.error, color: scheme.onError }}
                    aria-label="End call"
                  >
                    <PhoneOff className="w-6 h-6" />
                  </button>
                </div>
              ) : (
                <div>
                  <div
                    className="rounded-2xl px-3 py-3 mb-3 flex items-center justify-between gap-2 min-h-[56px]"
                    style={{ backgroundColor: scheme.surfaceContainerHigh }}
                  >
                    <span
                      className="text-xl font-medium tracking-wide truncate flex-1 text-center"
                      style={{ color: scheme.onSurface }}
                      data-testid="dialer-display"
                    >
                      {dialNumber || 'Enter number'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDialNumber((prev) => prev.slice(0, -1))}
                      className="w-9 h-9 rounded-full flex items-center justify-center m3-spring-press cursor-pointer shrink-0"
                      style={{ color: scheme.onSurfaceVariant }}
                      aria-label="Delete digit"
                    >
                      <Delete className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {DIALER_KEYS.map((key) => (
                      <button
                        key={key.digit}
                        type="button"
                        onClick={() => handleDialDigit(key.digit)}
                        className="h-12 rounded-full flex flex-col items-center justify-center leading-none m3-spring-press cursor-pointer"
                        style={{
                          backgroundColor: scheme.surfaceContainerHigh,
                          color: scheme.onSurface,
                        }}
                      >
                        <span className="text-lg font-semibold">{key.digit}</span>
                        {key.letters && (
                          <span
                            className="text-[9px] tracking-widest mt-0.5"
                            style={{ color: scheme.onSurfaceVariant }}
                          >
                            {key.letters}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={toggleCall}
                      className="h-12 px-8 rounded-full flex items-center gap-2 font-semibold text-sm m3-spring-press cursor-pointer shadow-sm"
                      style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
                    >
                      <PhoneCall className="w-4 h-4" />
                      Call
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div
            className="rounded-2xl p-4 border space-y-2"
            style={{
              backgroundColor: scheme.surfaceContainer,
              borderColor: scheme.outlineVariant,
            }}
          >
            <div className="text-sm font-semibold">Tonal Role Mapping</div>
            <ul className="text-xs space-y-2" style={{ color: scheme.onSurfaceVariant }}>
              <li className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: scheme.surfaceContainerHigh }} />
                <span>Numeric keys use <code>surfaceContainerHigh</code> for soft hierarchy.</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: scheme.primaryContainer }} />
                <span>Operators use <code>primaryContainer</code> for quick scanning.</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: scheme.tertiaryContainer }} />
                <span>Clear/Edit actions use <code>tertiaryContainer</code> to separate from math keys.</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: scheme.primary }} />
                <span>Primary action (Equals / Call) anchors attention with <code>primary</code>.</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('calc');
                setExpr('249.99*3-50');
                setResult(evaluateSimpleCalc('249.99*3-50'));
              }}
              className="px-3 py-1.5 rounded-full text-xs font-medium border m3-spring-press cursor-pointer"
              style={{
                borderColor: scheme.outlineVariant,
                backgroundColor: scheme.surface,
                color: scheme.onSurface,
              }}
            >
              Load Sample Total
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('dialer');
                setCalling(false);
                setDialNumber('+1 (650) 253-0000');
              }}
              className="px-3 py-1.5 rounded-full text-xs font-medium border m3-spring-press cursor-pointer"
              style={{
                borderColor: scheme.outlineVariant,
                backgroundColor: scheme.surface,
                color: scheme.onSurface,
              }}
            >
              Sample Phone Number
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
