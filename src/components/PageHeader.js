import ContentHeader from './micro/ContentHeader';
import BreadCrumbs from './micro/Breadcrumbs';
import homeIcon from '../assets/img/home.png';
import React from 'react';
import { Container } from './ui';
import { CountBadge } from './ui/CountBadge';
import { cn } from './ui/cn';

const tabBtnClass = (active) =>
  cn('nav-sidebar-btn cursor-pointer', active && 'nav-sidebar-btn-active');

export const PageHeader = ({ tabs, currentTab, setCurrentTab, title, description }) => (
  <>
    <ContentHeader>
      <Container>
        {currentTab && (
          <BreadCrumbs>
            <button type="button" className="flex items-center justify-center gap-1.5 text-white">
              <img src={homeIcon} alt="home-icon" />
              <span>Dashboard</span>
            </button>
            <span className="text-[10px] text-white"> / </span>
            <span className="text-sm font-medium text-slate-200">
              {tabs ? tabs[currentTab]?.name : currentTab}
            </span>
          </BreadCrumbs>
        )}
        <div className="flex flex-col gap-3 font-poppins">
          {title && (
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h2>
          )}
          {description && (
            <p
              className="m-0 max-w-3xl text-base leading-relaxed text-slate-200 sm:text-lg"
              dangerouslySetInnerHTML={{ __html: description }}
            />
          )}
        </div>
      </Container>
    </ContentHeader>

    {currentTab !== 'info' &&
      currentTab !== 'confirmation' &&
      currentTab !== 'edit' &&
      tabs &&
      Object.keys(tabs)?.length > 0 && (
        <div className="border-t border-slate-800 bg-slate-900/80 py-[30px]">
          <Container>
            <div className="flex w-full flex-row gap-[25px] overflow-x-auto [&::-webkit-scrollbar]:hidden">
              {Object.keys(tabs).map((tab, iTab) => {
                const tabData = tabs[tab];
                if (!tabData || tabData.hidden) return null;
                return (
                  <button
                    type="button"
                    className={tabBtnClass(currentTab === tab)}
                    key={iTab}
                    onClick={() => {
                      if (!tabData.onClick && setCurrentTab) {
                        setCurrentTab(tab);
                      } else if (tabData?.onClick) {
                        tabData.onClick(tab);
                      }
                    }}
                  >
                    {tabData?.name}
                    <CountBadge active={currentTab === tab} value={tabData?.count} />
                  </button>
                );
              })}
            </div>
          </Container>
        </div>
      )}
  </>
);
