/* global __PHONE_ADDRESSES__ */
// Live: the website's own address. On your own computer: its address on the Wi-Fi.
export const phoneAddresses = () => (import.meta.env.DEV ? __PHONE_ADDRESSES__ : [window.location.origin]);
export const isLocalAddress = (address) => address !== window.location.origin;
