import React from 'react';
import goback from '../assets/icons/goback.png';
import { cn } from './ui/cn';

export const SideMenu = ({ isOpen, closeMenu, links = [] }) => (
  <>
    <div
      className={cn(
        'fixed inset-0 z-[9999999] bg-black/60 transition-all duration-500',
        isOpen ? 'visible opacity-100' : 'invisible opacity-0'
      )}
      onClick={closeMenu}
      aria-hidden={!isOpen}
    />
    <div
      className={cn(
        'fixed top-0 z-[99999999] h-screen w-full max-w-[387px] bg-slate-900 shadow-2xl transition-[right] duration-300 ease-out',
        isOpen ? 'right-0 animate-slide-in-right' : '-right-full'
      )}
    >
      <div className="flex justify-end bg-modal-bg px-10 py-8">
        <img
          src={goback}
          alt="Close menu"
          onClick={closeMenu}
          className="h-[18px] w-[18px] cursor-pointer brightness-0 invert"
        />
      </div>
      <div className="flex justify-center">
        <ul className="m-0 w-full list-none p-0">
          {links.map((link, iLink) => (
            <li
              key={iLink}
              onClick={closeMenu}
              className="border-b border-white/20 px-10 py-4 last:border-b-0 [&_a]:block [&_a]:w-full [&_a]:text-white [&_button]:block [&_button]:w-full [&_button]:border-none [&_button]:bg-transparent [&_button]:text-left [&_button]:text-white"
            >
              {link}
            </li>
          ))}
        </ul>
      </div>
    </div>
  </>
);
