import React, { useState, useEffect, useRef } from 'react';
import PubNub from 'pubnub';
import { PubNubProvider } from 'pubnub-react';
import { Chat } from '@pubnub/react-chat-components';
import Channels from './Channels';
import Messaging from './Messaging';
import chatChannels from '../../static/chat-channels.json';
import MemberListing from './MembersList';

import Modal from 'react-modal';
import { modalClassNames } from '../../context/ModalContext';
import { useSelector } from 'react-redux';

const hasPubNubKeys = () =>
  Boolean(process.env.REACT_APP_PUBNUB_PUBLISH && process.env.REACT_APP_PUBNUB_SUBSCRIBE);

const ChatUnavailable = ({ message }) => (
  <div className="flex h-full min-h-[320px] w-full flex-col items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/80 p-8 text-center">
    <h3 className="text-lg font-semibold text-white">Friends chat</h3>
    <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">{message}</p>
  </div>
);

const ChatComponent = () => {
  const [theme, setTheme] = useState('dark');
  const user = useSelector((state) => state?.auth?.value?.user);
  const [currentChannel, setCurrentChannel] = useState(chatChannels[0]);

  const [startChat, setStartChat] = useState(false);
  const [username, setUsername] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [chatError, setChatError] = useState(null);

  const pubnub = useRef(null);

  const userId = user?.username || user?.email || user?._id || '';

  const getCurrentChatData = () => {
    if (!pubnub.current || !userId) {
      setStartChat(true);
      return;
    }

    pubnub.current.whereNow({ uuid: userId }, (status, response) => {
      if (status?.error) {
        console.warn('PubNub whereNow:', status);
        setChatError('Could not load your chat channels. Using default room.');
      }

      const channels = response?.channels;
      if (Array.isArray(channels) && channels.length > 0) {
        const match = chatChannels.find((c) => c.id === channels[0]);
        if (match) {
          setCurrentChannel(match);
        }
      }

      setStartChat(true);
    });
  };

  useEffect(() => {
    if (!hasPubNubKeys()) {
      return;
    }

    if (!userId) {
      setShowModal(true);
      return;
    }

    setShowModal(false);
    pubnub.current = new PubNub({
      publishKey: process.env.REACT_APP_PUBNUB_PUBLISH,
      subscribeKey: process.env.REACT_APP_PUBNUB_SUBSCRIBE,
      userId,
      autoNetworkDetection: true,
      restore: true,
    });
    getCurrentChatData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const confirmUsername = () => {
    const nextId = username.trim();
    if (!nextId) {
      return;
    }

    pubnub.current = new PubNub({
      publishKey: process.env.REACT_APP_PUBNUB_PUBLISH,
      subscribeKey: process.env.REACT_APP_PUBNUB_SUBSCRIBE,
      userId: nextId,
      autoNetworkDetection: true,
      restore: true,
    });
    setShowModal(false);
    getCurrentChatData();
  };

  if (!hasPubNubKeys()) {
    return (
      <ChatUnavailable message="Live chat is not configured for this environment. Add REACT_APP_PUBNUB_PUBLISH and REACT_APP_PUBNUB_SUBSCRIBE to enable Friends chat." />
    );
  }

  return (
    <div className="relative flex h-full max-h-screen w-full justify-center overflow-hidden rounded-xl border border-slate-700/80 bg-slate-900">
      <Modal isOpen={showModal} {...modalClassNames}>
        <h2>Please enter your username</h2>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="mt-3 w-full rounded border border-slate-600 bg-slate-900 px-3 py-2 text-white"
        />
        <button type="button" onClick={confirmUsername} className="btn-action mt-4">
          Confirm
        </button>
      </Modal>

      {chatError && (
        <p className="absolute left-0 right-0 top-0 z-10 bg-amber-900/90 px-4 py-2 text-center text-xs text-amber-100">
          {chatError}
        </p>
      )}

      {startChat && pubnub.current ? (
        <PubNubProvider client={pubnub.current}>
          <Chat theme={theme} currentChannel={currentChannel?.id}>
            <Messaging theme={theme} setTheme={setTheme} currentChannel={currentChannel} />
            <Channels
              setCurrentChannel={setCurrentChannel}
              groupChannels={chatChannels.filter((c) => c.id?.startsWith('space.'))}
            />
            <MemberListing theme={theme} memberList={[]} />
          </Chat>
        </PubNubProvider>
      ) : (
        <div className="flex items-center justify-center p-12 text-slate-400">Loading chat…</div>
      )}
    </div>
  );
};

export default ChatComponent;
