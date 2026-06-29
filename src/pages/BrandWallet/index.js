import React from 'react';
import { useSelector } from 'react-redux';
import { PageHeader } from '../../components/PageHeader';
import { ConnectWalletButton } from '../../components/Wallet/ConnectWalletButton';
import { formatWalletAddress } from '../../utils/ethereum';

const BrandWallet = () => {
  const user = useSelector((state) => state.auth.value.user);

  return (
    <main className="min-h-[calc(100vh-185.66px)]">
      <PageHeader
        tabs={false}
        currentTab="My Wallet"
        title="My Wallet"
        description="Link an EVM wallet to your brand account for future on-chain features."
      />

      <div className="flex min-w-0 max-w-full flex-1 flex-col gap-8 bg-mesh-gradient py-10">
        <div className="mx-auto w-3/4 max-md:w-[calc(100%-44px)]">
          <div className="card-surface mx-auto max-w-lg p-8 text-center">
            <h3 className="mb-2 text-xl font-semibold text-slate-100">Linked wallet</h3>
            {user?.wallet_address ? (
              <>
                <p className="font-mono text-sm text-primary" title={user.wallet_address}>
                  {formatWalletAddress(user.wallet_address, 8, 6)}
                </p>
                <p className="mt-4 text-sm text-slate-500">
                  This address is saved on your profile. Use the consumer wallet at{' '}
                  <code className="text-slate-400">/wallet</code> for NFT holdings.
                </p>
                <div className="mt-6">
                  <ConnectWalletButton label="Switch wallet" className="max-w-xs mx-auto" />
                </div>
              </>
            ) : (
              <>
                <p className="mb-6 text-sm leading-relaxed text-slate-500">
                  No wallet linked yet. Connect MetaMask or another browser wallet to associate an
                  address with this brand account.
                </p>
                <ConnectWalletButton className="max-w-xs mx-auto" />
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default BrandWallet;
