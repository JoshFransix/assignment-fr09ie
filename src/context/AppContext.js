import React, { createContext, useEffect, useMemo, useRef } from 'react';
import PubNub from 'pubnub';
import { PubNubProvider } from 'pubnub-react';
import { useDispatch, useSelector } from 'react-redux';
import { getAuthUser } from '../store/authSlice';
import { getInitialCounts } from '../store/dashboardSlice';
import { getInitialCampaigns } from '../store/campaignSlice';
import { getInitialNft } from '../store/nftSlice';

const AppContext = createContext({});

const hasPubNubKeys = () =>
  Boolean(process.env.REACT_APP_PUBNUB_PUBLISH && process.env.REACT_APP_PUBNUB_SUBSCRIBE);

const AppProvider = ({ children }) => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.value.user);
  const [fetchingUser, setFetchingUser] = React.useState(true);
  const authCheckStarted = useRef(false);

  const pubnub = useMemo(() => {
    if (!hasPubNubKeys()) {
      return null;
    }
    return new PubNub({
      publishKey: process.env.REACT_APP_PUBNUB_PUBLISH,
      subscribeKey: process.env.REACT_APP_PUBNUB_SUBSCRIBE,
      userId: user?.username || user?.email || 'guest',
    });
  }, [user?.username, user?.email]);

  useEffect(() => {
    if (user) {
      setFetchingUser(false);
      dispatch(getInitialCounts({}));
      if (!user.is_superadmin && !user.wallet) {
        dispatch(getInitialCampaigns({}));
        dispatch(getInitialNft({}));
      }
      return;
    }

    if (authCheckStarted.current) {
      return;
    }
    authCheckStarted.current = true;

    dispatch(
      getAuthUser({
        callback: () => setFetchingUser(false),
      })
    );
  }, [user, dispatch]);

  const content = !fetchingUser ? children : null;

  return (
    <AppContext.Provider value={{}}>
      {pubnub ? <PubNubProvider client={pubnub}>{content}</PubNubProvider> : content}
    </AppContext.Provider>
  );
};

export default AppProvider;
