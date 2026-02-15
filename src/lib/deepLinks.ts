import { EhailProvider } from './types';

/**
 * Generate a deep link to open an e-hailing app with the destination pre-set.
 * Falls back to the web URL if the app isn't installed.
 */
export function openEhailApp(
  provider: EhailProvider,
  deepLink: string,
  fallbackUrl: string
): void {
  // On mobile, attempt the deep link first
  if (typeof window === 'undefined') return;

  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  if (isMobile) {
    // Set a timeout to redirect to fallback if the deep link doesn't open
    const timeout = setTimeout(() => {
      window.location.href = fallbackUrl;
    }, 1500);

    // Listen for visibility change (app opened successfully)
    const handleVisibility = () => {
      if (document.hidden) {
        clearTimeout(timeout);
        document.removeEventListener('visibilitychange', handleVisibility);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    // Attempt to open the deep link
    window.location.href = deepLink;
  } else {
    // On desktop, open the web version in a new tab
    window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
  }
}

/**
 * Get the app store URL for an e-hailing provider.
 */
export function getAppStoreUrl(provider: EhailProvider): string {
  const isIOS = typeof navigator !== 'undefined' && /iPhone|iPad|iPod/i.test(navigator.userAgent);

  switch (provider) {
    case 'grab':
      return isIOS
        ? 'https://apps.apple.com/my/app/grab-superapp/id647268330'
        : 'https://play.google.com/store/apps/details?id=com.grabtaxi.passenger';
    case 'indrive':
      return isIOS
        ? 'https://apps.apple.com/my/app/indrive-ride-and-deliver/id681117154'
        : 'https://play.google.com/store/apps/details?id=sinet.startup.inDriver';
    case 'mycar':
      return isIOS
        ? 'https://apps.apple.com/my/app/mycar-e-hailing/id1450498285'
        : 'https://play.google.com/store/apps/details?id=my.mycar.rider';
    default:
      return '#';
  }
}

/**
 * Get provider brand color for UI display.
 */
export function getProviderColor(provider: EhailProvider): string {
  switch (provider) {
    case 'grab':
      return '#00B14F';
    case 'indrive':
      return '#C2F542';
    case 'mycar':
      return '#FF6B00';
    default:
      return '#6B7280';
  }
}
