import { useState } from 'react';
import { submitContact } from '../services/publicApi';

const EMPTY_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '', // honeypot spam field
};

function validateForm(values) {
  const next = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (name.length < 2) next.name = 'Name must be at least 2 characters.';
  else if (name.length > 100) next.name = 'Name must be at most 100 characters.';

  if (!email) next.email = 'Email address is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    next.email = 'Please enter a valid email address.';
  }

  if (subject.length < 2) next.subject = 'Subject must be at least 2 characters.';
  else if (subject.length > 160) next.subject = 'Subject must be at most 160 characters.';

  if (message.length < 10) next.message = 'Message must be at least 10 characters.';
  else if (message.length > 4000) next.message = 'Message must be at most 4000 characters.';

  return next;
}

export function useContactForm() {
  const [values, setValues] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [feedback, setFeedback] = useState('');

  const handleChange = (field) => (event) => {
    const val = event.target.value;
    setValues((prev) => ({ ...prev, [field]: val }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (status === 'success' || status === 'error') {
      setStatus('idle');
      setFeedback('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === 'submitting') return;

    const clientErrors = validateForm(values);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setStatus('error');
      setFeedback('Please correct the highlighted fields and try again.');
      return;
    }

    setStatus('submitting');
    setFieldErrors({});
    setFeedback('');

    try {
      const response = await submitContact({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
        website: values.website,
      });

      setStatus('success');
      setFeedback(response?.message || 'Your message has been received.');
      setValues(EMPTY_FORM);
    } catch (err) {
      if (Array.isArray(err.errors) && err.errors.length > 0) {
        const mapped = {};
        for (const item of err.errors) {
          if (item.path) mapped[item.path] = item.message;
        }
        setFieldErrors(mapped);
      }

      setStatus('error');
      if (err.status === 429) {
        setFeedback('Too many submissions. Please wait a few minutes before trying again.');
      } else {
        setFeedback(err.message || 'Unable to send message right now. Please try again later.');
      }
    }
  };

  return {
    values,
    fieldErrors,
    status,
    feedback,
    isSubmitting: status === 'submitting',
    handleChange,
    handleSubmit,
  };
}
