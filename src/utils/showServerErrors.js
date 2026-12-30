// Puts server field errors under the matching form fields.
// Returns false when there are none, so the caller can show a toast.
export function showServerErrors(error, setError) {
  const fields = error?.response?.data?.fields ?? [];
  fields.forEach(({ field, message }, index) => {
    setError(field, { type: 'server', message }, { shouldFocus: index === 0 });
  });
  return fields.length > 0;
}
