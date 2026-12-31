import { StudioFontFamilyId } from './studioPresets';

export type NavRouteIconId = 'home' | 'compass' | 'bell' | 'user' | 'bookmark' | 'settings';
export type NavChromeType = 'navigation-bar' | 'navigation-rail' | 'modal-drawer';
export type NavTransitionStyle = 'slide-horizontal' | 'fade-through' | 'shared-axis-z';

export interface NavDestinationNode {
  id: string;
  route: string;
  label: string;
  screenTitle: string;
  subtitle: string;
  icon: NavRouteIconId;
  hasNestedDetail: boolean;
  detailRoute: string;
  headerFont: StudioFontFamilyId | 'inherit';
}

export interface NavFlowConfig {
  startRoute: string;
  chromeType: NavChromeType;
  transitionStyle: NavTransitionStyle;
  destinations: NavDestinationNode[];
}

export function createDefaultNavFlowConfig(): NavFlowConfig {
  return {
    startRoute: 'home',
    chromeType: 'navigation-bar',
    transitionStyle: 'fade-through',
    destinations: [
      {
        id: 'dest-home',
        route: 'home',
        label: 'Home',
        screenTitle: 'Studio Feed',
        subtitle: 'Live dynamic tokens & featured M3 templates.',
        icon: 'home',
        hasNestedDetail: true,
        detailRoute: 'home/detail/{itemId}',
        headerFont: 'inherit',
      },
      {
        id: 'dest-explore',
        route: 'explore',
        label: 'Explore',
        screenTitle: 'Explore Patterns',
        subtitle: 'Adaptive navigation rails, cards & motion curves.',
        icon: 'compass',
        hasNestedDetail: true,
        detailRoute: 'explore/pattern/{patternId}',
        headerFont: 'inherit',
      },
      {
        id: 'dest-alerts',
        route: 'alerts',
        label: 'Alerts',
        screenTitle: 'Activity Center',
        subtitle: 'Build checks, Gradle updates & contrast alerts.',
        icon: 'bell',
        hasNestedDetail: false,
        detailRoute: 'alerts/log/{id}',
        headerFont: 'inherit',
      },
      {
        id: 'dest-profile',
        route: 'profile',
        label: 'Settings',
        screenTitle: 'Theme & Device',
        subtitle: 'Configure typography, clock faces & dynamic seed.',
        icon: 'settings',
        hasNestedDetail: false,
        detailRoute: 'profile/preferences',
        headerFont: 'inherit',
      },
    ],
  };
}

export function moveNavDestination(
  destinations: NavDestinationNode[],
  index: number,
  delta: -1 | 1,
): NavDestinationNode[] {
  const target = index + delta;
  if (index < 0 || index >= destinations.length || target < 0 || target >= destinations.length) {
    return destinations;
  }
  const next = [...destinations];
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved);
  return next;
}

export function sanitizeRouteSlug(raw: string, fallback = 'screen'): string {
  const clean = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_/-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return clean || fallback;
}

export function sanitizeNavFlowConfig(
  raw: Partial<NavFlowConfig> | null | undefined,
): NavFlowConfig {
  const base = createDefaultNavFlowConfig();
  if (!raw || typeof raw !== 'object') return base;
  const dests =
    Array.isArray(raw.destinations) && raw.destinations.length >= 2
      ? raw.destinations
          .slice(0, 6)
          .map((d, i) => ({
            id: typeof d?.id === 'string' && d.id ? d.id : `dest-${i}`,
            route: sanitizeRouteSlug(typeof d?.route === 'string' ? d.route : `tab_${i + 1}`, `tab_${i + 1}`),
            label: typeof d?.label === 'string' && d.label.trim() ? d.label.trim() : `Tab ${i + 1}`,
            screenTitle:
              typeof d?.screenTitle === 'string' && d.screenTitle.trim()
                ? d.screenTitle.trim()
                : `Screen ${i + 1}`,
            subtitle:
              typeof d?.subtitle === 'string' && d.subtitle.trim()
                ? d.subtitle.trim()
                : 'Compose screen destination.',
            icon: (['home', 'compass', 'bell', 'user', 'bookmark', 'settings'].includes(
              String(d?.icon),
            )
              ? d.icon
              : 'bookmark') as NavRouteIconId,
            hasNestedDetail: Boolean(d?.hasNestedDetail),
            detailRoute:
              typeof d?.detailRoute === 'string' && d.detailRoute.trim()
                ? d.detailRoute.trim()
                : 'detail/{itemId}',
            headerFont: (typeof d?.headerFont === 'string' && d.headerFont ? d.headerFont : 'inherit') as
              | StudioFontFamilyId
              | 'inherit',
          }))
      : base.destinations;

  const chromeType: NavChromeType =
    raw.chromeType === 'navigation-rail' || raw.chromeType === 'modal-drawer'
      ? raw.chromeType
      : 'navigation-bar';
  const transitionStyle: NavTransitionStyle =
    raw.transitionStyle === 'slide-horizontal' || raw.transitionStyle === 'shared-axis-z'
      ? raw.transitionStyle
      : 'fade-through';
  const startRoute =
    typeof raw.startRoute === 'string' && dests.some((d) => d.route === raw.startRoute)
      ? raw.startRoute
      : dests[0].route;

  return {
    startRoute,
    chromeType,
    transitionStyle,
    destinations: dests,
  };
}

export function generateComposeNavGraphKt(
  flow: NavFlowConfig,
  packageName = 'com.studio.m3.app',
): string {
  const safePkg = packageName.trim() || 'com.studio.m3.app';
  const start = flow.destinations.some((d) => d.route === flow.startRoute)
    ? flow.startRoute
    : flow.destinations[0]?.route ?? 'home';

  const routeItemsList = flow.destinations
    .map(
      (d) =>
        `    TopLevelRoute("${d.route}", "${d.label.replace(/"/g, '\\"')}", Icons.Rounded.${
          d.icon === 'home'
            ? 'Home'
            : d.icon === 'compass'
              ? 'Explore'
              : d.icon === 'bell'
                ? 'Notifications'
                : d.icon === 'user'
                  ? 'Person'
                  : d.icon === 'bookmark'
                    ? 'Bookmark'
                    : 'Settings'
        }),`,
    )
    .join('\n');

  const composables = flow.destinations
    .map((d) => {
      const mainBlock = `        composable("${d.route}") {
            ${d.screenTitle.replace(/[^a-zA-Z0-9]/g, '')}Screen(
                onOpenDetail = { ${
                  d.hasNestedDetail
                    ? `navController.navigate("${d.detailRoute.replace(/\{[^}]+\}/g, 'preview_1')}")`
                    : '/* No nested route */'
                } }
            )
        }`;
      if (!d.hasNestedDetail) return mainBlock;
      const argName = d.detailRoute.match(/\{([^}]+)\}/)?.[1] ?? 'itemId';
      return `${mainBlock}
        composable("${d.detailRoute}") { backStackEntry ->
            DetailScreen(
                id = backStackEntry.arguments?.getString("${argName}") ?: "preview_1",
                onNavigateBack = { navController.popBackStack() },
            )
        }`;
    })
    .join('\n');

  return `package ${safePkg}.navigation

import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.*

data class TopLevelRoute(val route: String, val label: String, val icon: ImageVector)

val StudioTopLevelRoutes = listOf(
${routeItemsList}
)

// Chrome: ${flow.chromeType} · Transition: ${flow.transitionStyle}
@Composable
fun StudioAppNavHost() {
    val navController = rememberNavController()
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route

    Scaffold(
        bottomBar = {
            NavigationBar {
                StudioTopLevelRoutes.forEach { dest ->
                    NavigationBarItem(
                        selected = currentRoute == dest.route,
                        onClick = {
                            navController.navigate(dest.route) {
                                popUpTo(navController.graph.findStartDestination().id) { saveState = true }
                                launchSingleTop = true
                                restoreState = true
                            }
                        },
                        icon = { Icon(dest.icon, contentDescription = dest.label) },
                        label = { Text(dest.label) },
                    )
                }
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = "${start}",
            modifier = Modifier.padding(innerPadding),
            enterTransition = { fadeIn() },
            exitTransition = { fadeOut() },
        ) {
${composables}
        }
    }
}`;
}
