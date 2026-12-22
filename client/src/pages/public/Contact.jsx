import { usePageContent } from '../../hooks/usePageContent';
import { useContactForm } from '../../hooks/useContactForm';
import { useSeo } from '../../hooks/useSeo';
import { PageHeaderSection } from '../../components/sections/PageHeaderSection';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';

export function Contact() {
  const { page } = usePageContent('contact');
  const {
    values,
    fieldErrors,
    status,
    feedback,
    isSubmitting,
    handleChange,
    handleSubmit,
  } = useContactForm();

  useSeo({
    title: page?.seo?.metaTitle || 'Contact',
    description: page?.seo?.metaDescription,
    ogImage: page?.seo?.ogImage,
  });

  const header = page?.sections?.find((s) => s.sectionType === 'pageHeader');

  return (
    <div>
      <PageHeaderSection
        eyebrow={header?.content?.eyebrow || 'Contact'}
        heading={header?.content?.heading || 'Get in Touch'}
        subheading={
          header?.content?.subheading ||
          'Send a message below for engineering roles, collaboration, or technical questions.'
        }
      />

      <div className="max-w-3xl mx-auto px-6 py-16">
        <Card variant="elevated">
            <h2 className="font-headline text-headline-sm text-on-surface mb-1">Send a Message</h2>
            <p className="text-body-sm text-on-surface-variant mb-6">
              All fields marked with * are required.
            </p>

            {status === 'success' && (
              <div
                role="status"
                className="mb-6 rounded border border-success/30 bg-success/10 px-4 py-3 text-body-sm text-success flex items-center gap-2.5"
              >
                <Icon name="check_circle" size={18} />
                <span>{feedback}</span>
              </div>
            )}

            {status === 'error' && feedback && (
              <div
                role="alert"
                className="mb-6 rounded border border-error/40 bg-error-container/50 px-4 py-3 text-body-sm text-error flex items-center gap-2.5"
              >
                <Icon name="error" size={18} />
                <span>{feedback}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Hidden honeypot field for spam protection */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.website}
                  onChange={handleChange('website')}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Input
                  id="contact-name"
                  label="Full name"
                  placeholder="Your name"
                  value={values.name}
                  onChange={handleChange('name')}
                  error={fieldErrors.name}
                  required
                />
                <Input
                  id="contact-email"
                  type="email"
                  label="Email address"
                  placeholder="you@company.com"
                  value={values.email}
                  onChange={handleChange('email')}
                  error={fieldErrors.email}
                  required
                />
              </div>

              <Input
                id="contact-subject"
                label="Subject"
                placeholder="Engineering role / project collaboration"
                value={values.subject}
                onChange={handleChange('subject')}
                error={fieldErrors.subject}
                required
              />

              <Textarea
                id="contact-message"
                label="Message"
                rows={5}
                placeholder="Share context about the role, timeline, or technical problem..."
                value={values.message}
                onChange={handleChange('message')}
                error={fieldErrors.message}
                required
              />

              <div className="pt-1 flex justify-end">
                <Button type="submit" size="lg" icon="send" disabled={isSubmitting}>
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </Button>
              </div>
            </form>
        </Card>
      </div>
    </div>
  );
}
