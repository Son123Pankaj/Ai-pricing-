import React, { useState, useEffect, useRef } from 'react';
import { Bot, Copy, Globe, MessageCircle, MoreHorizontal, PhoneCall, Sparkles, X } from 'lucide-react';
import VoiceAssistantPreview from './VoiceAssistantPreview';

export default function FloatingActions() {
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const dockRef = useRef(null);

  // Close assistant on Escape key
  useEffect(() => {
    if (!isAssistantOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsAssistantOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAssistantOpen]);

  // Collapse the quick-contact menu on Escape or when clicking elsewhere
  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setIsMenuOpen(false); };
    const onDown = (e) => { if (dockRef.current && !dockRef.current.contains(e.target)) setIsMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown); };
  }, [isMenuOpen]);

  // Verified company WhatsApp link configured in repository (+91 85600 00600)
  const whatsappUrl = `https://wa.me/918560000600?text=${encodeURIComponent(
    'Hello Avyukta Intellicall, I would like to know more about your services.'
  )}`;
  const dubaiWhatsappUrl = 'https://wa.me/971501020519';
  const aiWhatsappUrl = 'https://wa.me/919216024667';
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('sales@avyukta.in');
      setCopyStatus('success');
    } catch (error) {
      console.warn('Unable to copy the sales email address.', error);
      setCopyStatus('error');
    }
  };

  return (
    <>
      <div className="floating-actions-dock" ref={dockRef} aria-label="Quick contact and AI assistant">
        {isMenuOpen && (
          <section
            className="floating-contact-panel"
            id="floating-actions-list"
            role="dialog"
            aria-labelledby="floating-contact-title"
          >
            <div className="floating-contact-header">
              <h2 id="floating-contact-title">Global Contact Desk</h2>
              <button
                type="button"
                className="floating-contact-close"
                onClick={() => setIsMenuOpen(false)}
                aria-label="Close contact desk"
              >
                <X size={18} />
              </button>
            </div>
            <div className="floating-contact-options">
              <a
                className="floating-contact-item"
                href="tel:+918560000600"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="floating-contact-icon is-blue"><PhoneCall size={19} /></span>
                <span><strong>Call Us (India Main)</strong><small>+91 85600 00600</small></span>
              </a>
              <a
                className="floating-contact-item"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="floating-contact-icon is-green"><MessageCircle size={19} /></span>
                <span><strong>WhatsApp (India Main)</strong><small>+91 85600 00600</small></span>
              </a>
              <a
                className="floating-contact-item"
                href={aiWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="floating-contact-icon is-violet"><Bot size={19} /></span>
                <span><strong>Chat with AI Bot</strong><small>+91 92160 24667</small></span>
              </a>
              <a
                className="floating-contact-item"
                href={dubaiWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="floating-contact-icon is-teal"><Globe size={19} /></span>
                <span><strong>Dubai Enquiry</strong><small>+971 50 102 0519 (WhatsApp)</small></span>
              </a>
              <a
                className="floating-contact-item"
                href="tel:+14084262726"
                onClick={() => setIsMenuOpen(false)}
              >
                <span className="floating-contact-icon is-navy"><Globe size={19} /></span>
                <span><strong>US Enquiry</strong><small>+1 408 426 2726 · Voice Call Only</small></span>
              </a>
            </div>
            <div className="floating-contact-email">
              <span className="floating-contact-email-label">EMAIL SALES</span>
              <div>
                <a href="mailto:sales@avyukta.in">sales@avyukta.in</a>
                <button type="button" onClick={copyEmail}>
                  <Copy size={14} /> {copyStatus === 'success' ? 'Copied' : 'Copy Email'}
                </button>
              </div>
              <span className="floating-contact-copy-status" role="status">
                {copyStatus === 'success' ? 'Email address copied.' : ''}
                {copyStatus === 'error' ? 'Unable to copy. Please copy the email address above.' : ''}
              </span>
            </div>
          </section>
        )}

        <div className="floating-contact-rail" role="group" aria-label="Quick contact shortcuts">
          <a
            href="tel:+918560000600"
            className="floating-btn floating-call-btn"
            aria-label="Call Avyukta IntelliCall"
            title="Call +91 85600 00600"
            onClick={() => setIsMenuOpen(false)}
          >
            <PhoneCall size={19} aria-hidden="true" />
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="floating-btn floating-whatsapp-btn"
            aria-label="WhatsApp Avyukta IntelliCall"
            title="WhatsApp +91 85600 00600"
            onClick={() => setIsMenuOpen(false)}
          >
            <MessageCircle size={19} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="floating-btn floating-ai-btn"
            onClick={() => { setIsAssistantOpen(true); setIsMenuOpen(false); }}
            aria-label="Open AI assistant"
            title="Chat with AI assistant"
          >
            <Bot size={19} aria-hidden="true" />
          </button>
          <a
            href={dubaiWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="floating-btn floating-dubai-btn"
            aria-label="WhatsApp Dubai enquiry"
            title="Dubai enquiry on WhatsApp"
            onClick={() => setIsMenuOpen(false)}
          >
            <MessageCircle size={19} aria-hidden="true" />
          </a>
          <a
            href="tel:+14084262726"
            className="floating-btn floating-us-btn"
            aria-label="Call US enquiry line"
            title="US enquiry +1 408 426 2726"
            onClick={() => setIsMenuOpen(false)}
          >
            <Globe size={19} aria-hidden="true" />
          </a>
          <button
            type="button"
            className={`floating-btn floating-main-btn ${isMenuOpen ? 'active' : ''}`}
            onClick={() => setIsMenuOpen(prev => !prev)}
            aria-expanded={isMenuOpen}
            aria-controls="floating-actions-list"
            aria-label={isMenuOpen ? 'Close contact desk' : 'Open global contact desk'}
            title={isMenuOpen ? 'Close contact desk' : 'Open global contact desk'}
          >
            <MoreHorizontal size={23} aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          className={`floating-mobile-connect-btn ${isMenuOpen ? 'is-open' : ''}`}
          onClick={() => setIsMenuOpen(prev => !prev)}
          aria-expanded={isMenuOpen}
          aria-controls="floating-actions-list"
          aria-label={isMenuOpen ? 'Close connect menu' : 'Open connect menu'}
        >
          <PhoneCall size={17} aria-hidden="true" />
          <span>Connect</span>
        </button>
      </div>

      {/* AI Assistant Slide-over / Modal */}
      {isAssistantOpen && (
        <div className="floating-ai-modal-backdrop" onClick={() => setIsAssistantOpen(false)}>
          <div 
            id="floating-ai-drawer" 
            className="floating-ai-modal-content"
            onClick={e => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="floating-ai-title"
          >
            <div className="floating-ai-modal-header">
              <div className="floating-ai-title-wrap">
                <div className="floating-ai-header-icon" aria-hidden="true">
                  <Sparkles size={18} aria-hidden="true" />
                </div>
                <div>
                  <h2 id="floating-ai-title">Avyukta AI Voice Assistant</h2>
                  <p>Interactive pricing, voice plans, and demo assistant</p>
                </div>
              </div>
              <button 
                type="button" 
                className="floating-ai-close-btn"
                onClick={() => setIsAssistantOpen(false)}
                aria-label="Close assistant"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="floating-ai-modal-body">
              <VoiceAssistantPreview />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
