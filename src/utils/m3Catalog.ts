import {
  SeasonalAnimationId,
  SeasonalTriggerMode,
  generateSeasonalComposeWrapper,
} from './seasonalAnimations';
import { StudioFontFamilyId } from './studioPresets';

export type ComponentCategory =
  | 'all'
  | 'actions'
  | 'containment'
  | 'navigation'
  | 'selection'
  | 'inputs'
  | 'feedback';

export type ComponentId =
  | 'buttons'
  | 'icon-buttons'
  | 'fab'
  | 'segmented-buttons'
  | 'cards'
  | 'dialogs'
  | 'bottom-sheet'
  | 'list-items'
  | 'navigation-bar'
  | 'top-app-bar'
  | 'tabs'
  | 'switches'
  | 'checkboxes-radios'
  | 'chips'
  | 'sliders'
  | 'text-fields'
  | 'date-picker'
  | 'progress'
  | 'badges'
  | 'snackbar';

export type WidgetColorRole = 'primary' | 'secondary' | 'tertiary';
export type WidgetCornerOverride = 'inherit' | 'sharp' | 'medium' | 'pill';

export interface InspectorConfig {
  componentId: ComponentId;
  variant: string;
  enabled: boolean;
  withIcon: boolean;
  isError: boolean;
  customLabel: string;
  colorRole: WidgetColorRole;
  cornerOverride: WidgetCornerOverride;
  fontOverride?: StudioFontFamilyId | 'inherit';
  seasonalAnimation?: SeasonalAnimationId;
  seasonalTrigger?: SeasonalTriggerMode;
}

export interface CatalogComponentMeta {
  id: ComponentId;
  name: string;
  composeSymbol: string;
  category: Exclude<ComponentCategory, 'all'>;
  description: string;
  variants: string[];
  supportsError?: boolean;
}

export const CATALOG_CATEGORIES: { id: ComponentCategory; label: string }[] = [
  { id: 'all', label: 'All Components' },
  { id: 'actions', label: 'Actions' },
  { id: 'containment', label: 'Containment' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'selection', label: 'Selection' },
  { id: 'inputs', label: 'Inputs & Pickers' },
  { id: 'feedback', label: 'Communication' },
];

export const CATALOG_COMPONENTS: CatalogComponentMeta[] = [
  {
    id: 'buttons',
    name: 'Common Buttons',
    composeSymbol: 'Button / FilledTonalButton / OutlinedButton',
    category: 'actions',
    description: 'Five emphasis levels from high-priority Filled actions to quiet Text buttons.',
    variants: ['Filled', 'Filled Tonal', 'Outlined', 'Elevated', 'Text'],
  },
  {
    id: 'icon-buttons',
    name: 'Icon Buttons',
    composeSymbol: 'IconButton / FilledIconButton',
    category: 'actions',
    description: 'Compact 40dp icon targets with optional toggle selection states.',
    variants: ['Standard', 'Filled', 'Tonal', 'Outlined'],
  },
  {
    id: 'fab',
    name: 'Floating Action Button',
    composeSymbol: 'FloatingActionButton / ExtendedFloatingActionButton',
    category: 'actions',
    description: 'Primary screen action anchored above content in Small, Standard, Large, and Extended forms.',
    variants: ['Standard', 'Small', 'Large', 'Extended'],
  },
  {
    id: 'segmented-buttons',
    name: 'Segmented Buttons',
    composeSymbol: 'SingleChoiceSegmentedButtonRow',
    category: 'actions',
    description: 'Connected option group for switching views or toggling multi-select filters.',
    variants: ['Single Choice', 'Multi Choice'],
  },
  {
    id: 'cards',
    name: 'Cards',
    composeSymbol: 'Card / ElevatedCard / OutlinedCard',
    category: 'containment',
    description: 'Elevated, Filled, and Outlined containers that group related media and actions.',
    variants: ['Elevated', 'Filled', 'Outlined'],
  },
  {
    id: 'dialogs',
    name: 'Dialogs',
    composeSymbol: 'AlertDialog',
    category: 'containment',
    description: 'Modal confirmation prompts that pause workflow until a choice is confirmed.',
    variants: ['Basic', 'Hero Icon'],
  },
  {
    id: 'bottom-sheet',
    name: 'Bottom Sheet',
    composeSymbol: 'ModalBottomSheet',
    category: 'containment',
    description: 'Anchored modal sheet with drag handle for contextual actions and details.',
    variants: ['Modal', 'Persistent'],
  },
  {
    id: 'list-items',
    name: 'List Items',
    composeSymbol: 'ListItem',
    category: 'containment',
    description: 'Structured 1-line, 2-line, and 3-line rows with leading avatars and trailing controls.',
    variants: ['Two-Line', 'Three-Line'],
  },
  {
    id: 'navigation-bar',
    name: 'Navigation Bar',
    composeSymbol: 'NavigationBar / NavigationBarItem',
    category: 'navigation',
    description: 'Bottom destination bar featuring active pill indicator and numeric badges.',
    variants: ['With Badges', 'Icons Only'],
  },
  {
    id: 'top-app-bar',
    name: 'Top App Bar',
    composeSymbol: 'TopAppBar / CenterAlignedTopAppBar',
    category: 'navigation',
    description: 'Contextual screen header with navigation icon, title, and overflow actions.',
    variants: ['Small', 'Center Aligned'],
  },
  {
    id: 'tabs',
    name: 'Tabs',
    composeSymbol: 'PrimaryTabRow / SecondaryTabRow',
    category: 'navigation',
    description: 'Primary and Secondary horizontal tab strips for organizing peer content panes.',
    variants: ['Primary', 'Secondary'],
  },
  {
    id: 'switches',
    name: 'Switches',
    composeSymbol: 'Switch',
    category: 'selection',
    description: 'Binary state toggle with optional inner check/close thumb icon.',
    variants: ['With Icon', 'Minimal'],
  },
  {
    id: 'checkboxes-radios',
    name: 'Checkboxes & Radios',
    composeSymbol: 'Checkbox / TriStateCheckbox / RadioButton',
    category: 'selection',
    description: 'Multi-select checkboxes with indeterminate parent state and exclusive radio groups.',
    variants: ['TriState', 'RadioGroup'],
  },
  {
    id: 'chips',
    name: 'Chips',
    composeSymbol: 'AssistChip / FilterChip / InputChip / SuggestionChip',
    category: 'selection',
    description: 'Compact interactive elements for filters, tags, smart actions, and user input.',
    variants: ['Filter', 'Assist', 'Input'],
  },
  {
    id: 'sliders',
    name: 'Sliders',
    composeSymbol: 'Slider / RangeSlider',
    category: 'selection',
    description: 'Continuous and discrete stepped sliders with live numeric value readout.',
    variants: ['Continuous', 'Discrete'],
  },
  {
    id: 'text-fields',
    name: 'Text Fields',
    composeSymbol: 'TextField / OutlinedTextField',
    category: 'inputs',
    description: 'Filled and Outlined text inputs with floating labels, helper text, and error validation.',
    variants: ['Outlined', 'Filled'],
    supportsError: true,
  },
  {
    id: 'date-picker',
    name: 'Date Picker',
    composeSymbol: 'DatePicker',
    category: 'inputs',
    description: 'Interactive calendar grid selector styled with primary container selection states.',
    variants: ['Docked', 'Modal'],
  },
  {
    id: 'progress',
    name: 'Progress Indicators',
    composeSymbol: 'LinearProgressIndicator / CircularProgressIndicator',
    category: 'feedback',
    description: 'Determinate and indeterminate linear tracks and circular rings.',
    variants: ['Linear', 'Circular'],
  },
  {
    id: 'badges',
    name: 'Badges',
    composeSymbol: 'BadgedBox / Badge',
    category: 'feedback',
    description: 'Small status dot and numeric count badges anchored to navigation icons.',
    variants: ['Numeric', 'Small Dot'],
  },
  {
    id: 'snackbar',
    name: 'Snackbar',
    composeSymbol: 'SnackbarHost / Snackbar',
    category: 'feedback',
    description: 'Transient inverse-surface banner with optional single action trigger.',
    variants: ['With Action', 'Simple'],
  },
];

export function filterCatalogComponents(
  category: ComponentCategory,
  searchQuery: string,
): CatalogComponentMeta[] {
  const q = searchQuery.trim().toLowerCase();
  return CATALOG_COMPONENTS.filter((item) => {
    const matchesCat = category === 'all' || item.category === category;
    if (!matchesCat) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.composeSymbol.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    );
  });
}

export function getDefaultInspectorConfig(id: ComponentId): InspectorConfig {
  const meta = CATALOG_COMPONENTS.find((c) => c.id === id) ?? CATALOG_COMPONENTS[0];
  return {
    componentId: id,
    variant: meta.variants[0],
    enabled: true,
    withIcon: true,
    isError: false,
    customLabel: meta.id === 'buttons' ? 'Continue' : meta.name,
    colorRole: 'primary',
    cornerOverride: 'inherit',
    fontOverride: 'inherit',
    seasonalAnimation: 'none',
    seasonalTrigger: 'always',
  };
}

function resolveShapeModifierExpr(override: WidgetCornerOverride): string | null {
  switch (override) {
    case 'sharp':
      return 'RoundedCornerShape(4.dp)';
    case 'medium':
      return 'RoundedCornerShape(12.dp)';
    case 'pill':
      return 'RoundedCornerShape(50)';
    case 'inherit':
      return null;
  }
}

export function generateComposeSnippet(config: InspectorConfig): string {
  const shapeExpr = resolveShapeModifierExpr(config.cornerOverride);
  const shapeProp = shapeExpr ? `\n    shape = ${shapeExpr},` : '';
  const colorRoleRef = `MaterialTheme.colorScheme.${config.colorRole}`;
  const label = config.customLabel.trim() || 'Continue';

  switch (config.componentId) {
    case 'buttons': {
      const fn =
        config.variant === 'Filled Tonal'
          ? 'FilledTonalButton'
          : config.variant === 'Outlined'
            ? 'OutlinedButton'
            : config.variant === 'Elevated'
              ? 'ElevatedButton'
              : config.variant === 'Text'
                ? 'TextButton'
                : 'Button';
      return `${fn}(
    onClick = { /* Handle click */ },${config.enabled ? '' : '\n    enabled = false,'}${shapeProp}
    colors = ButtonDefaults.buttonColors(containerColor = ${colorRoleRef}),
) {${config.withIcon ? '\n    Icon(Icons.Rounded.Check, contentDescription = null, modifier = Modifier.size(18.dp))\n    Spacer(Modifier.width(8.dp))' : ''}
    Text("${label}")
}`;
    }
    case 'text-fields': {
      const fn = config.variant === 'Filled' ? 'TextField' : 'OutlinedTextField';
      const fieldSnippet = `${fn}(
    value = textValue,
    onValueChange = { textValue = it },
    label = { Text("${label}") },${config.enabled ? '' : '\n    enabled = false,'}${config.isError ? '\n    isError = true,\n    supportingText = { Text("Required field") },' : ''}${shapeProp}
)`;
      return generateSeasonalComposeWrapper(
        config.seasonalAnimation ?? 'none',
        config.seasonalTrigger ?? 'always',
        fieldSnippet,
      );
    }
    case 'switches':
      return `Switch(
    checked = checked,
    onCheckedChange = { checked = it },${config.enabled ? '' : '\n    enabled = false,'}
    colors = SwitchDefaults.colors(checkedTrackColor = ${colorRoleRef}),${
        config.withIcon
          ? '\n    thumbContent = { if (checked) Icon(Icons.Rounded.Check, contentDescription = null) }'
          : ''
      }
)`;
    default:
      return `${CATALOG_COMPONENTS.find((c) => c.id === config.componentId)?.composeSymbol.split(' / ')[0] ?? 'Surface'}(
    modifier = Modifier.padding(12.dp),${shapeProp}
    color = ${colorRoleRef},
) {
    Text("${label}")
}`;
  }
}
