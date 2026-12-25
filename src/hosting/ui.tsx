import { useState, type ReactNode, type FormEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as Menu from '@radix-ui/react-dropdown-menu';
import { Link } from 'react-router-dom';
import {
  X,
  CalendarDays,
  ArrowUpRight,
  Link2,
  Globe,
  MapPin,
  Pencil,
  Plus,
  ExternalLink,
  Inbox,
} from 'lucide-react';
import { toast } from 'sonner';
import { copy, eventLink, range, status, useWorkspace, message, type HostEvent } from './model';

export function Brand() {
  return (
    <Link to="/" className="dl-brand" aria-label="DevLinkHub home">
      <span />
      DevLinkHub
    </Link>
  );
}
export function Avatar({ name, demo = false }: { name: string; demo?: boolean }) {
  return demo ? (
    <img src="/organizer.svg" alt="" className="dl-avatar" />
  ) : (
    <span className="dl-avatar">
      {name
        .split(' ')
        .filter(Boolean)
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()}
    </span>
  );
}
export function Popup({
  title,
  close,
  children,
  wide = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="dl-overlay" />
        <Dialog.Content
          className={'dl-popup dl ' + (wide ? 'wide' : '')}
          aria-describedby={undefined}
        >
          <div className="dl-pop-title">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close aria-label="Close" className="icon-btn">
              <X />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Dropdown({
  trigger,
  children,
  align = 'end',
}: {
  trigger: ReactNode;
  children: ReactNode;
  align?: 'start' | 'end';
}) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger asChild>{trigger}</Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align={align} sideOffset={7} collisionPadding={10} className="dl-menu dl">
          {children}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
export const Option = Menu.Item;
export function Form({
  save,
  children,
  label = 'Save changes',
  extra,
  cancel,
}: {
  save: (data: FormData) => Promise<void>;
  children: ReactNode;
  label?: string;
  extra?: ReactNode;
  cancel?: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await save(new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter));
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="dl-form">
      {children}
      {error && (
        <div role="alert" className="problem">
          {error}
        </div>
      )}
      <div className="form-end">
        {cancel && (
          <button type="button" className="btn" onClick={cancel}>
            Cancel
          </button>
        )}
        {extra && <fieldset disabled={busy}>{extra}</fieldset>}
        <button className="btn primary" disabled={busy}>
          {busy ? 'Please wait…' : label}
        </button>
      </div>
    </form>
  );
}
export function Blank({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <section className="dl-blank">
      <Inbox />
      <h3>{title}</h3>
      {children}
    </section>
  );
}
export function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="dl-heading">
      <h1 tabIndex={-1}>{title}</h1>
      <div className="actions">{children}</div>
    </div>
  );
}
export function CreateButton() {
  const { edit } = useWorkspace();
  return (
    <button className="btn primary" onClick={() => edit()}>
      <Plus />
      Create event
    </button>
  );
}
export function EventBadge({ event }: { event: HostEvent }) {
  const s = status(event);
  return (
    <span className={'dl-badge ' + s}>
      <i />
      {s}
    </span>
  );
}
export function EventBanner({
  event,
  publicPage = false,
}: {
  event: HostEvent;
  publicPage?: boolean;
}) {
  return (
    <section className={'dl-hero cover-' + event.cover}>
      <div className="dl-art" style={event.coverImage ? { backgroundImage: `url(${event.coverImage})`, backgroundPosition: `${event.coverX ?? 50}% ${event.coverY ?? 50}%`, transform: `scale(${event.coverZoom ?? 1})` } : undefined} />
      <div className="hero-content">
        <div className="hero-status">
          <EventBadge event={event} />
          <span>{event.type}</span>
        </div>
        {publicPage ? <h1>{event.name}</h1> : <h2>{event.name}</h2>}
        <div className="hero-meta">
          <span>
            <CalendarDays />
            {range(event)}
          </span>
          <b />
          {event.mode === 'Online' ? (
            <span>
              <Globe />
              Online
            </span>
          ) : (
            <span>
              <MapPin />
              {event.location}
              {event.mode === 'Hybrid' ? ' · Hybrid' : ''}
            </span>
          )}
        </div>
        {!publicPage && <HeroActions event={event} />}
      </div>
    </section>
  );
}
function HeroActions({ event }: { event: HostEvent }) {
  const { edit, mutate } = useWorkspace();
  return (
    <div className="actions">
      {event.published ? (
        <>
          <a
            className="btn hero-btn"
            href={eventLink(event)}
            target="_blank"
            rel="noopener noreferrer"
          >
            View event page
            <ArrowUpRight />
          </a>
          <button
            onClick={() => copy(eventLink(event))}
            className="btn glass"
            title="Copy event link"
            aria-label="Copy event link"
          >
            <Link2 />
          </button>
        </>
      ) : (
        <button
          className="btn hero-btn"
          onClick={async () => {
            try {
              await mutate('edit', { ...event, published: true });
              toast.success('Event published');
            } catch (e) {
              toast.error(message(e));
            }
          }}
        >
          <ExternalLink />
          Publish event
        </button>
      )}
      <button onClick={() => edit(event)} className="btn glass hero-edit" title="Edit event">
        <Pencil />
        <span>Edit event</span>
      </button>
    </div>
  );
}
