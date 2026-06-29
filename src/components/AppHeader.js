import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';

import { CompanyLogo } from './micro/CompanyLogo';
import { HamburgerMenu, ProfileIcon2 } from '../assets/icons';
import headerNav from '../static/main-nav.json';
import { logout } from '../store/authSlice';
import { SideMenu } from './SideMenu';
import { Container } from './ui';
import { CountBadge } from './ui/CountBadge';
import { cn } from './ui/cn';
import { useNavBadgeCounts } from '../hooks/useNavBadgeCounts';

const navButtonClass = (active) =>
  cn(
    'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border-none bg-transparent px-1.5 py-1 text-base font-medium text-slate-300 transition-all duration-200 hover:bg-white/10 hover:text-white lg:gap-2 lg:px-2 lg:text-lg',
    active && 'bg-white/10 text-white shadow-sm'
  );

const AppHeader = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.value.user);
  const countData = useNavBadgeCounts();

  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const dropdownHandler = (e) => {
    e.preventDefault();
    setShowDropdown((prev) => !prev);
  };

  const menuItems = headerNav.filter((item) => {
    if (user?.is_superadmin && item?.admin) return true;
    if (!user?.is_superadmin && !item?.admin) return true;
    return false;
  });

  const hidden =
    location.pathname === '/wallet' ||
    location.pathname.includes('get-nft') ||
    location.pathname.includes('confirm-email') ||
    location.pathname.includes('create-wallet');

  const renderNavButton = (item, index) => {
    const active = location.pathname.includes(item.path);
    return (
      <button
        key={index + 1}
        type="button"
        className={navButtonClass(active)}
        onClick={() => navigate(item.path)}
      >
        {item.pathName}
        {item?.count && (
          <CountBadge active={active} value={countData[item?.count] ?? 0} />
        )}
      </button>
    );
  };

  return (
    <>
      <header hidden={hidden} id="app-header" className="bg-header-gradient shadow-md">
        {!user.kyb_passed && !user.is_superadmin && (
          <div className="w-full border-b border-amber-700/50 bg-amber-950/40 px-5 py-3 text-sm text-amber-200">
            <Container>
              KYB verification is required before campaign submission. Complete company validation on the{' '}
              <a className="font-semibold text-amber-100 underline-offset-2 hover:underline" href="/dashboard">
                dashboard
              </a>
              .
            </Container>
          </div>
        )}

        <Container className="relative py-4 max-lg:w-full">
          <div className="flex items-center gap-4 lg:gap-6">
            <div className="shrink-0 lg:mr-2">
              <a href="/dashboard" className="inline-flex items-center">
                <CompanyLogo variant="header" />
              </a>
            </div>
            <div className="flex min-w-0 flex-1 items-center justify-between gap-4">
              <div className="hidden min-w-0 flex-1 items-center gap-4 overflow-x-auto md:flex lg:gap-6 xl:gap-8 [&::-webkit-scrollbar]:hidden">
                {menuItems.map((item, index) => renderNavButton(item, index))}
              </div>
              <div className="ml-auto shrink-0">
                <div className="flex items-center justify-start gap-4">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={dropdownHandler}
                      className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 transition hover:bg-white/10 lg:gap-3"
                    >
                      <ProfileIcon2 className="h-[25px] w-[25px] fill-blue-header" />
                      {user?.first_name && user?.last_name && (
                        <span className="hidden max-w-[140px] truncate lg:inline">
                          {user.first_name} {user.last_name}
                        </span>
                      )}
                    </button>
                  </div>
                  <HamburgerMenu
                    className={cn(
                      'hidden h-[26px] w-[26px] fill-white max-md:block',
                      showMobileMenu && 'active'
                    )}
                    onClick={() => setShowMobileMenu(true)}
                  />
                </div>
                <p className="mt-4 hidden text-white xl:block">
                  Need some help?{' '}
                  <button
                    type="button"
                    className="border-none bg-transparent p-0 pl-1.5 font-bold text-white underline-offset-2 hover:underline"
                  >
                    Click here
                  </button>
                </p>
              </div>
            </div>
          </div>
        </Container>
      </header>

      <SideMenu
        isOpen={showDropdown}
        closeMenu={() => setShowDropdown(false)}
        links={[
          <NavLink to="/dashboard/user/profile">Account Profile (KYC)</NavLink>,
          <NavLink to="/dashboard/company/profile">Company Profile (KYB)</NavLink>,
          <NavLink to="/dashboard/user/security">Account Security</NavLink>,
          <NavLink to="/dashboard/company/invoices">Invoices</NavLink>,
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              dispatch(logout());
            }}
          >
            Logout
          </button>,
        ]}
      />

      <SideMenu
        isOpen={showMobileMenu}
        closeMenu={() => setShowMobileMenu(false)}
        links={menuItems.map((item, index) => renderNavButton(item, index))}
      />
    </>
  );
};

export default AppHeader;
