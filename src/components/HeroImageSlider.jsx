import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { trackPromotion } from '../utils/trackPromotion';
import './HeroImageSlider.css';

// Each campaign supplies a stable id, accessible title and render({ priority }).
// Stacked grid cells reserve the height of the tallest campaign at each breakpoint.
export default function HeroImageSlider({ id, slides, label = 'Featured promotions' }) {
  const region = useRef(null);
  const touch = useRef(null);
  const [position, setPosition] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(!document.hidden);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const lastImpression = useRef(null);
  const count = slides.length;
  const multiple = count > 1;
  const index = Math.min(position, Math.max(0, count - 1));
  const active = slides[index];
  const rotating = multiple && visible && pageVisible && !paused && !hovered && !focused;

  useEffect(() => {
    if (!count) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(region.current);
    const onVisibility = () => setPageVisible(!document.hidden);
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => { if (media.matches) setPaused(true); };
    media.addEventListener('change', onMotion);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', onMotion);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [count]);

  useEffect(() => {
    if (visible && pageVisible && active && lastImpression.current !== active.id) {
      trackPromotion('view_promotion', active.id);
      lastImpression.current = active.id;
    }
  }, [visible, pageVisible, active]);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => setPosition((index + 1) % count), 6000);
    return () => window.clearTimeout(timer);
  }, [rotating, index, count]);

  if (!active) return null;

  function select(next, action) {
    const destination = (next + count) % count;
    setPosition(destination);
    trackPromotion('promotion_interaction', slides[destination].id, action);
  }

  function onKeyDown(event) {
    if (!multiple || event.altKey || event.ctrlKey || event.metaKey) return;
    const keys = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: count - 1 };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    // A link in the outgoing panel becomes inert. Keep keyboard focus in the carousel.
    if (event.target.closest('.promo-panel')) region.current.focus({ preventScroll: true });
    select(keys[event.key], 'keyboard');
  }

  function onTouchEnd(event) {
    const start = touch.current;
    touch.current = null;
    if (!multiple || !start || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) select(index + (dx < 0 ? 1 : -1), 'swipe');
  }

  return (
    <section id={id} className="promo-slider" ref={region} aria-label={label}
      aria-roledescription={multiple ? 'carousel' : undefined} tabIndex={multiple ? 0 : undefined}
      onKeyDown={onKeyDown} onPointerEnter={event => setHovered(event.pointerType === 'mouse')} onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)} onBlur={event => setFocused(event.currentTarget.contains(event.relatedTarget))}>
      <div className="promo-stage"
        onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
        onTouchCancel={() => { touch.current = null; }} onTouchEnd={onTouchEnd}>
        {slides.map((slide, i) => (
          <div key={slide.id} className="promo-panel" data-active={index === i}
            role={multiple ? 'group' : undefined} aria-roledescription={multiple ? 'slide' : undefined}
            aria-label={multiple ? `${i + 1} of ${count}: ${slide.title}` : undefined} inert={index !== i}>
            {slide.render({ priority: i === 0 })}
          </div>
        ))}
      </div>
      {multiple && <>
        <div className="promo-controls">
          <button type="button" className="promo-arrow" aria-label="Previous promotion" onClick={() => select(index - 1, 'previous')}><ChevronLeft /></button>
          {slides.map((slide, i) => <button type="button" className="promo-dot" key={slide.id}
            aria-label={`Show promotion ${i + 1}, ${slide.title}`} aria-current={i === index || undefined}
            onClick={() => select(i, 'pagination')} />)}
          <button type="button" className="promo-pause" aria-label={paused ? 'Resume automatic rotation' : 'Pause automatic rotation'}
            onClick={() => { setPaused(!paused); trackPromotion('promotion_interaction', active.id, paused ? 'resume' : 'pause'); }}>
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
          <button type="button" className="promo-arrow" aria-label="Next promotion" onClick={() => select(index + 1, 'next')}><ChevronRight /></button>
        </div>
        <span className="sr-only" aria-live={rotating ? 'off' : 'polite'}>{active.title}, {index + 1} of {count}</span>
      </>}
    </section>
  );
}
