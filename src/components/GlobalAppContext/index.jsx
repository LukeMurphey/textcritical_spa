import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import features from './features.json';
import { ENDPOINT_SOCIAL_LOGIN, ENDPOINT_USER_PREFERENCES } from "../Endpoints/urls";
import RemoteStorage from "../Settings/RemoteStorage";

export const GlobalAppContext = React.createContext({});

export const GlobalAppContextProvider = ({ children }) => {

  // This will store information about whether the user is logged in or not.
  const [authInfo, setAuthInfo] = useState({});
  const [authLoadingDone, setAuthLoadingDone] = useState(false);

  // This stores the storage provider that will store user preferences
  const [storageProvider, setStorageProvider] = useState(null);

  // Get the user preferences
  const getPreferences = (csrfToken) => {
    fetch(ENDPOINT_USER_PREFERENCES())
      .then((res) => res.json())
      .then((prefs) => {
        // eslint-disable-next-line no-console
        console.info("Successfully loaded the user's preferences");
        setStorageProvider(new RemoteStorage(prefs, csrfToken));
        setAuthLoadingDone(true);
      })
  };

  // Get information about the logged in user
  const getAuthInfo = () => {
    fetch(ENDPOINT_SOCIAL_LOGIN())
      .then((res) => res.json())
      .then((newData) => {
        setAuthInfo(newData);

        // Start getting the preferences from the server if the user is authenticated
        if (
          newData &&
          newData.authenticated &&
          Object.prototype.hasOwnProperty.call(newData, "csrf_token")
        ) {
          getPreferences(newData.csrf_token);
        } else {
          setAuthLoadingDone(true);
        }
      })
      .catch(() => {
        setAuthLoadingDone(true);
      });
  };

  // Get the authentication information
  useEffect(() => {
    getAuthInfo();
  }, []);

  const checkAuthenticationState = () => {
    setAuthLoadingDone(false);
    getAuthInfo();
  }

  /**
   * Open the login window and refresh the authentication state once the login completes.
   *
   * @param {function} onComplete Called after the user successfully logs in
   */
  const openLoginWindow = (onComplete = null) => {
    if (!authInfo.login_google) {
      return;
    }

    const loginWindow = window.open(authInfo.login_google, 'login_google', 'height=500,width=800');

    const checkAuthWindowURL = () => {
      if (!loginWindow || loginWindow.closed) {
        return;
      }

      try {
        if (loginWindow.document.location && loginWindow.document.location.pathname === '/auth_success') {
          // Refresh the authentication info and close the window now that it is done
          checkAuthenticationState();
          loginWindow.close();

          if (onComplete) {
            onComplete();
          }
          return;
        }
      } catch (e) {
        // This is due the window being on the Google login page (a different origin).
        // Ignore it for now and wait for the page to be redirected to the app login page.
      }

      setTimeout(checkAuthWindowURL, 500);
    };

    checkAuthWindowURL();
  };

  return (
    <GlobalAppContext.Provider value={{ features, authentication: { authLoadingDone, ...authInfo, checkAuthenticationState, openLoginWindow }, storageProvider}}>
      {children}
    </GlobalAppContext.Provider>
  );
};

GlobalAppContextProvider.propTypes = {
  children: PropTypes.element.isRequired,
};

export default GlobalAppContextProvider;
