import { Outlet } from 'react-router-dom';
import AppBackdrop from './AppBackdrop';
import SiteNav from './SiteNav';

export default function Layout() {
  return (
    <div className="min-h-screen text-[#f6f5f2]">
      <AppBackdrop />
      <SiteNav />
      <main className="relative z-10 mx-auto max-w-[100rem] px-5 pb-16 pt-28 sm:px-7 lg:px-10">
        <Outlet />
      </main>
    </div>
  );
}
