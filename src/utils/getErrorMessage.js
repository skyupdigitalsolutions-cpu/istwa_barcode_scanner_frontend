const GENERAL = 'Something went wrong. Please try again.';

export function getErrorMessage(error) {
  if (typeof error === 'string') return error;
  if (error?.code === 'ECONNABORTED') {
    return 'This is taking too long. Check your internet connection and try again.';
  }
  if (error?.request && !error.response) {
    return navigator.onLine
      ? 'The server cannot be reached. Please try again in a minute.'
      : 'You are offline. Connect to the internet and try again.';
  }

  const { code, message, reference } = error?.response?.data ?? {};
  // The server gives a code when it knows what is wrong.
  const isUnknown = error?.response?.status >= 500 && (!code || code === 'SERVER_ERROR');
  if (isUnknown || !message) {
    return reference ? `${GENERAL} If it continues, share this code: ${reference}` : GENERAL;
  }
  return message;
}
