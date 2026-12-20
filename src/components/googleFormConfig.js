// Google Form backend for the Contact section.
// The portfolio keeps its own UI; submissions are POSTed straight to the form,
// so responses land in Google Forms / the linked Google Sheet.

export const GOOGLE_FORM = {
  // Form: "Project Brief — Gaurav Kumar Portfolio"
  formId: '1FAIpQLSc0GXL3U7MZiUaTXZZTXEvX5e8QRyhD9FYXRDf_VQ2SGDWCsw',
  fields: {
    name: 'entry.13527747',
    email: 'entry.1254662049',
    projectType: 'entry.1813994212',
    budget: 'entry.1521413067',
    timeline: 'entry.2060624121',
    message: 'entry.1498734575',
  },
};

export const isGoogleFormConfigured = () => Boolean(GOOGLE_FORM.formId);

export const submitToGoogleForm = async (values) => {
  const body = new URLSearchParams();
  Object.entries(GOOGLE_FORM.fields).forEach(([key, entry]) => {
    body.append(entry, values[key] ?? '');
  });

  // Google Forms sends no CORS headers, so mode: 'no-cors' returns an opaque response
  // whose delivery cannot be verified client-side. Reserve `confirmed: true` strictly for
  // a readable 2xx acknowledgement.
  const response = await fetch(`https://docs.google.com/forms/d/e/${GOOGLE_FORM.formId}/formResponse`, {
    method: 'POST',
    mode: 'no-cors',
    body,
  });

  const confirmed = Boolean(response && response.type !== 'opaque' && response.ok);
  return {
    confirmed,
    opaque: response?.type === 'opaque',
  };
};
