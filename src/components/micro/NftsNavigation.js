import React from 'react';
import { useSelector } from 'react-redux';

import nftSteps from '../../static/nft-stepper.json';
import campaignNav from '../../static/campaign-sidebar.json';
import campaignSteps from '../../static/campaign-stepper.json';
import VerticalStepper from '../VerticalStepper';
import { CountBadge } from '../ui/CountBadge';
import { cn } from '../ui/cn';

const navBtnClass = (active) =>
  cn('nav-sidebar-btn cursor-pointer', active && 'nav-sidebar-btn-active');

const NftsNavigation = ({
  create = false,
  campaign = false,
  setCurrentTab,
  currentTab,
  kyc = false,
}) => {
  const allCampaigns = useSelector((state) => state.campaigns);

  return (
    <aside className="flex min-w-0 flex-[0_1_300px] flex-wrap border-r border-slate-800 bg-slate-900/90 backdrop-blur-sm">
      {!create && campaign && !kyc && (
        <div className="flex flex-1 flex-col items-end p-8 font-poppins animate-fade-in">
          <div className="flex w-full flex-col gap-4 overflow-x-auto [&::-webkit-scrollbar]:hidden">
            {campaignNav.map((item, index) => (
              <button
                key={index + 1}
                type="button"
                className={navBtnClass(currentTab === item.type)}
                onClick={() => setCurrentTab(item.type)}
              >
                {item.name}
                <CountBadge
                  active={currentTab === item.type}
                  value={
                    item.type === 'draft'
                      ? allCampaigns.draft.length
                      : item.type === 'live'
                        ? allCampaigns.live.length
                        : allCampaigns.whitelisted.length
                  }
                />
              </button>
            ))}
          </div>
        </div>
      )}
      {create && !campaign && !kyc && (
        <div className="flex flex-1 flex-col items-end p-[30px] font-poppins">
          <h3 className="mb-8 text-right text-2xl font-semibold text-slate-100">
            Create NFT
          </h3>
          <VerticalStepper currentTab={currentTab} steps={nftSteps} />
        </div>
      )}
      {create && campaign && !kyc && (
        <div className="flex flex-1 flex-col items-end p-[30px] font-poppins">
          <h3 className="mb-8 text-right text-2xl font-semibold text-slate-100">
            Create Campaign
          </h3>
          <VerticalStepper currentTab={currentTab} steps={campaignSteps} />
        </div>
      )}
      {!create && !campaign && kyc && (
        <div className="flex flex-1 flex-col p-8 font-poppins animate-fade-in">
          <div className="rounded-2xl border border-indigo-500/30 bg-indigo-950/40 p-6 text-left shadow-sm">
            <h3 className="mb-3 text-base font-semibold text-indigo-300">Important information</h3>
            <p className="text-sm leading-relaxed text-slate-400">
              We take privacy and security very seriously. Our privacy policy explains how and for
              what purposes we collect, use, retain, disclose, and safeguard any personal data you
              provide to us.
            </p>
            <a
              href="https://blaiexs.io/faq"
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-block text-sm font-semibold text-primary transition-colors hover:text-button-text hover:underline"
            >
              Any questions? Visit our FAQ
            </a>
          </div>
        </div>
      )}
    </aside>
  );
};

export default NftsNavigation;
