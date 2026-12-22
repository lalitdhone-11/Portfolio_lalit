import { useConsent } from '../../app/ConsentContext';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Modal } from '../ui/Modal';

export function ConsentBanner() {
  const {
    consentState,
    preferencesOpen,
    closePreferences,
    acceptConsent,
    rejectConsent,
    withdrawConsent,
  } = useConsent();

  const showBanner = consentState === 'unknown';

  return (
    <>
      {showBanner && (
        <div
          role="dialog"
          aria-live="polite"
          aria-label="Analytics consent"
          className="fixed bottom-4 left-4 right-4 z-50 max-w-2xl mx-auto rounded-lg border border-outline-variant bg-surface-container p-5 shadow-lg"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-on-surface font-title text-title-md">
                <Icon name="privacy_tip" size={19} className="text-primary" />
                <span>Privacy-first analytics</span>
              </div>
              <p className="text-body-sm text-on-surface-variant text-pretty">
                With your permission, this site records anonymous page views using random first-party IDs to understand which projects visitors find helpful. No IP addresses, fingerprints, or third-party trackers are used.
              </p>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <Button variant="secondary" size="sm" onClick={rejectConsent}>
                Reject
              </Button>
              <Button variant="primary" size="sm" onClick={acceptConsent}>
                Accept
              </Button>
            </div>
          </div>
        </div>
      )}

      <Modal
        open={preferencesOpen}
        onClose={closePreferences}
        title="Privacy & Analytics Preferences"
        description="Control whether anonymous first-party analytics are collected during your visit."
        footer={
          <>
            {consentState === 'accepted' ? (
              <Button variant="danger" onClick={withdrawConsent}>
                Withdraw & Delete My Data
              </Button>
            ) : (
              <Button variant="secondary" onClick={rejectConsent}>
                Keep Rejected
              </Button>
            )}
            <Button variant="primary" onClick={acceptConsent}>
              Accept Analytics
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-body-sm text-on-surface-variant">
          <p>
            Current status: <strong className="text-on-surface capitalize">{consentState}</strong>
          </p>
          <p>
            When accepted, we store only a random visitor ID, random session ID, page path (without query strings), coarse device/browser/OS category, and sanitized referrer hostname.
          </p>
          <p>
            When rejected or withdrawn, no visitor/session identifiers are generated, and withdrawing immediately deletes all previously recorded events tied to your anonymous ID.
          </p>
        </div>
      </Modal>
    </>
  );
}
