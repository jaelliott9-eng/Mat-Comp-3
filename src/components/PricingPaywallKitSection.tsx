import { useState } from 'react';
import { Check, CreditCard, Sparkles, Tag } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface PricingPaywallKitSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

interface TierSpec {
  id: 'starter' | 'pro' | 'studio';
  name: string;
  tagline: string;
  monthly: number;
  annual: number;
  recommended?: boolean;
  perks: string[];
}

const TIERS: TierSpec[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'Personal theming',
    monthly: 4,
    annual: 3,
    perks: ['Dynamic seed palettes', 'Light & dark exports', 'Up to 3 saved themes'],
  },
  {
    id: 'pro',
    name: 'Pro Creator',
    tagline: 'Full Compose & XML studio',
    monthly: 12,
    annual: 8,
    recommended: true,
    perks: [
      'Unlimited saved themes',
      'Adaptive Icon & Splash ZIP',
      'WCAG contrast auto-fix',
      'Custom font & spring export',
    ],
  },
  {
    id: 'studio',
    name: 'Team Studio',
    tagline: 'Multi-brand shipping',
    monthly: 29,
    annual: 22,
    perks: ['White-label flavor matrix', 'Shared token changelog', 'Priority asset kits'],
  },
];

export function PricingPaywallKitSection({
  scheme,
  onTriggerSnackbar,
}: PricingPaywallKitSectionProps) {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('annual');
  const [selectedId, setSelectedId] = useState<TierSpec['id']>('pro');
  const [promoCode, setPromoCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);

  const activeTier = TIERS.find((t) => t.id === selectedId) ?? TIERS[1];
  const basePrice = billing === 'annual' ? activeTier.annual : activeTier.monthly;
  const finalPrice = Math.max(0, basePrice * (1 - appliedDiscount));

  const applyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (!code) {
      setAppliedDiscount(0);
      return;
    }
    if (code === 'M3SAVE' || code === 'STUDIO20') {
      setAppliedDiscount(0.2);
      onTriggerSnackbar(`Promo ${code} applied (20% off)`);
    } else {
      setAppliedDiscount(0);
      onTriggerSnackbar('Try code M3SAVE for 20% off preview');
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
            style={{ backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }}
          >
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-semibold leading-tight">
              Pricing, Paywall &amp; Checkout Kit
            </h3>
            <p className="text-xs sm:text-sm" style={{ color: scheme.onSurfaceVariant }}>
              Preview subscription tiers, Best Value emphasis, promo input, and checkout summary.
            </p>
          </div>
        </div>

        <div
          className="inline-flex rounded-full p-1 border"
          style={{
            backgroundColor: scheme.surfaceContainer,
            borderColor: scheme.outlineVariant,
          }}
        >
          <button
            type="button"
            onClick={() => setBilling('monthly')}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium m3-spring cursor-pointer"
            style={{
              backgroundColor: billing === 'monthly' ? scheme.primary : 'transparent',
              color: billing === 'monthly' ? scheme.onPrimary : scheme.onSurfaceVariant,
            }}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBilling('annual')}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium m3-spring cursor-pointer flex items-center gap-1.5"
            style={{
              backgroundColor: billing === 'annual' ? scheme.primary : 'transparent',
              color: billing === 'annual' ? scheme.onPrimary : scheme.onSurfaceVariant,
            }}
          >
            Annual
            <span
              className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold"
              style={{
                backgroundColor:
                  billing === 'annual' ? scheme.primaryContainer : scheme.tertiaryContainer,
                color:
                  billing === 'annual' ? scheme.onPrimaryContainer : scheme.onTertiaryContainer,
              }}
            >
              -33%
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-4">
        {TIERS.map((tier) => {
          const isSelected = tier.id === selectedId;
          const price = billing === 'annual' ? tier.annual : tier.monthly;
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => setSelectedId(tier.id)}
              className="relative text-left rounded-3xl p-4 border-2 m3-spring cursor-pointer flex flex-col justify-between"
              style={{
                backgroundColor: isSelected ? scheme.primaryContainer : scheme.surface,
                borderColor: isSelected ? scheme.primary : scheme.outlineVariant,
                color: isSelected ? scheme.onPrimaryContainer : scheme.onSurface,
              }}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <div className="text-sm font-semibold">{tier.name}</div>
                    <div
                      className="text-xs"
                      style={{
                        color: isSelected ? scheme.onPrimaryContainer : scheme.onSurfaceVariant,
                        opacity: isSelected ? 0.85 : 1,
                      }}
                    >
                      {tier.tagline}
                    </div>
                  </div>
                  {tier.recommended && (
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0"
                      style={{
                        backgroundColor: scheme.tertiary,
                        color: scheme.onTertiary,
                      }}
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      Best Value
                    </span>
                  )}
                </div>

                <div className="my-3 flex items-baseline gap-1">
                  <span className="text-3xl font-bold tracking-tight">${price}</span>
                  <span
                    className="text-xs"
                    style={{
                      color: isSelected ? scheme.onPrimaryContainer : scheme.onSurfaceVariant,
                    }}
                  >
                    / mo {billing === 'annual' ? 'billed yearly' : ''}
                  </span>
                </div>

                <ul className="space-y-1.5 text-xs mb-3">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex items-center gap-2">
                      <Check
                        className="w-3.5 h-3.5 shrink-0"
                        style={{ color: isSelected ? scheme.primary : scheme.secondary }}
                      />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className="text-[11px] font-semibold pt-2 border-t flex items-center justify-between"
                style={{ borderColor: scheme.outlineVariant }}
              >
                <span>{isSelected ? 'Selected Plan' : 'Choose Plan'}</span>
                {isSelected && <Check className="w-3.5 h-3.5" />}
              </div>
            </button>
          );
        })}
      </div>

      <div
        className="rounded-2xl p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{
          backgroundColor: scheme.surfaceContainerHigh,
          borderColor: scheme.outlineVariant,
        }}
      >
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <Tag className="w-4 h-4 shrink-0" style={{ color: scheme.onSurfaceVariant }} />
          <input
            type="text"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
            placeholder="Promo code (try M3SAVE)"
            aria-label="Promo code"
            className="flex-1 min-w-0 px-3 py-1.5 rounded-xl text-xs border outline-none"
            style={{
              backgroundColor: scheme.surface,
              borderColor: scheme.outlineVariant,
              color: scheme.onSurface,
            }}
          />
          <button
            type="button"
            onClick={applyPromo}
            className="px-3 py-1.5 rounded-xl text-xs font-medium m3-spring-press cursor-pointer shrink-0"
            style={{
              backgroundColor: scheme.secondaryContainer,
              color: scheme.onSecondaryContainer,
            }}
          >
            Apply
          </button>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-4">
          <div className="text-right">
            <div className="text-[11px]" style={{ color: scheme.onSurfaceVariant }}>
              {activeTier.name} ({billing})
              {appliedDiscount > 0 ? ' · -20%' : ''}
            </div>
            <div className="text-lg font-bold leading-tight">
              ${finalPrice.toFixed(2)}
              <span className="text-xs font-normal" style={{ color: scheme.onSurfaceVariant }}>
                /mo
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onTriggerSnackbar(
                `Preview checkout: ${activeTier.name} at $${finalPrice.toFixed(2)}/mo`,
              )
            }
            className="px-5 py-2.5 rounded-full text-xs font-semibold m3-spring-press cursor-pointer shadow-sm shrink-0"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            Start Free Trial
          </button>
        </div>
      </div>
    </section>
  );
}
