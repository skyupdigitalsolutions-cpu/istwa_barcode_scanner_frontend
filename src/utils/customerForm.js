import { EMPTY_CUSTOMER } from '../hooks/invoiceDraft.js';

// A saved customer as form values: missing details are empty text.
export const toCustomerForm = (customer) =>
  Object.fromEntries(Object.keys(EMPTY_CUSTOMER).map((key) => [key, customer?.[key] ?? '']));
