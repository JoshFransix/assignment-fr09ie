import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import store from './store';
import { Provider } from 'react-redux';

import 'react-intl-tel-input/dist/main.css';
import 'react-datepicker/dist/react-datepicker.css';
import 'react-toastify/dist/ReactToastify.css';
import './styles/tailwind.css';
import './styles/datepicker-overrides.css';
import './styles/intl-tel-input-overrides.css';
import { installMetaMaskErrorSuppression } from './utils/metamaskErrorFilter';

installMetaMaskErrorSuppression();

// Suppress react-intl-tel-input defaultProps warning
const originalError = console.error;
console.error = (...args) => {
  if (
    typeof args[0] === 'string' &&
    args[0].includes('Support for defaultProps will be removed from function components')
  ) {
    return;
  }
  originalError.call(console, ...args);
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <Provider store={store}>
    <App />
  </Provider>
);
