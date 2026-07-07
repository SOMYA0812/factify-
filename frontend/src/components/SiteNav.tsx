import CardNav from './CardNav';

const logo = `data:image/svg+xml,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <path fill="none" stroke="#f6f5f2" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="M31 6c3 12 7 19 21 20-13 3-19 8-21 22-3-14-8-20-21-22 14-1 18-8 21-20Z"/>
  <path fill="none" stroke="#f6f5f2" stroke-width="4" stroke-linecap="round" d="M47 8v10M42 13h10"/>
</svg>
`)}`;

const items = [
  {
    label: 'Start',
    bgColor: 'rgb(24 23 28 / 92%)',
    textColor: '#f6f5f2',
    links: [
      { label: 'Home', href: '/home', ariaLabel: 'Open Factify home' },
      { label: 'Check a claim', href: '/verify', ariaLabel: 'Check a claim' },
    ],
  },
  {
    label: 'Insights',
    bgColor: 'rgb(30 29 34 / 92%)',
    textColor: '#f6f5f2',
    links: [
      { label: 'Overview', href: '/dashboard', ariaLabel: 'Open overview' },
      { label: 'Uploads', href: '/verify?tab=file', ariaLabel: 'Open file uploads' },
    ],
  },
  {
    label: 'Records',
    bgColor: 'rgb(20 19 24 / 92%)',
    textColor: '#f6f5f2',
    links: [
      { label: 'History', href: '/history', ariaLabel: 'Open history' },
      { label: 'Saved', href: '/bookmarks', ariaLabel: 'Open saved results' },
      { label: 'Settings', href: '/profile', ariaLabel: 'Open settings' },
    ],
  },
];

export default function SiteNav() {
  return (
    <CardNav
      logo={logo}
      logoAlt="Factify mark"
      brand="Factify"
      items={items}
      ctaLabel="Check"
      ctaHref="/verify"
      baseColor="rgb(19 18 23 / 72%)"
      menuColor="#f6f5f2"
      buttonBgColor="#f6f5f2"
      buttonTextColor="#0b0a0d"
    />
  );
}
