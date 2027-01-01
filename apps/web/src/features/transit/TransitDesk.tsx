import { DraftRecovery } from '@/components/ui/DraftRecovery';
import { useState } from 'react';
import { useStoredState } from '@/hooks/useStoredState';
import { Sky } from './Sky';
import {
  altitude,
  clock,
  endOfNight,
  exposureSlots,
  issue,
  nextSlot,
  targets,
  validPlan,
  type Booking,
} from './night';
import styles from './TransitDesk.module.css';

export function TransitDesk() {
  const [slot, setSlot] = useState(6),
    [target, setTarget] = useState(0),
    [duration, setDuration] = useState(2);
  const [plan, setPlan, persisted, recovery] = useStoredState<Booking[]>(
    'transit-desk.plan.v1',
    [],
    validPlan,
  );
  const [status, setStatus] = useState('');
  const proposal = { target, start: slot, duration };
  const reason = issue(proposal, plan);
  const next = nextSlot(proposal, plan);
  function scrub(value: number) {
    setSlot(value);
    setStatus('');
  }
  const body = targets[target];
  return (
    <main data-testid="transit-desk" className={styles.room}>
      <header>
        <div>
          <p className={styles.kicker}>Observatory / Night operations</p>
          <h1>Transit Desk</h1>
        </div>
        <p>Plan a telescope shift beneath a fictional sky.</p>
      </header>
      <div className={styles.layout}>
        <section className={styles.chart} aria-label="Sky chart">
          <div className={styles.chartHead}>
            <h2>Sky position</h2>
            <span>{clock(slot)} LT</span>
          </div>
          <Sky slot={slot} target={target} />
          <div className={styles.readout}>
            <strong>{body.name}</strong>
            <span>{Math.round(altitude(target, slot))}° altitude</span>
          </div>
          <div className={styles.scrubber}>
            <label htmlFor="transit-time">Shift time</label>
            <input
              data-testid="transit-desk-transit-time"
              id="transit-time"
              type="range"
              min={0}
              max={endOfNight}
              step={1}
              value={slot}
              aria-valuetext={clock(slot) + ' local time'}
              onChange={(e) => scrub(Number(e.target.value))}
            />
            <div className={styles.availability} aria-hidden="true">
              {Array.from({ length: endOfNight }, (_, index) => (
                <i
                  key={index}
                  data-visible={index >= body.rise && index < body.set}
                  data-booked={plan.some((b) => index >= b.start && index < b.start + b.duration)}
                />
              ))}
            </div>
            <div className={styles.ticks}>
              <span>20:00</span>
              <span>00:00</span>
              <span>04:00</span>
            </div>
          </div>
          <p className={styles.legend}>
            <span>Visible</span>
            <span>Reserved</span>
          </p>
        </section>
        <section className={styles.planner} aria-label="Reservation editor">
          <h2>Observation window</h2>
          <fieldset>
            <legend>Tracking target</legend>
            <div className={styles.targets}>
              {targets.map((item, i) => (
                <button
                  data-testid="transit-desk-button"
                  aria-pressed={target === i}
                  key={item.code}
                  onClick={() => {
                    setTarget(i);
                    setStatus('');
                  }}
                >
                  <i style={{ background: item.color }} />
                  <strong>{item.name}</strong>
                  <small>{item.type}</small>
                </button>
              ))}
            </div>
          </fieldset>
          <div className={styles.window}>
            <span>Visible this shift</span>
            <strong>
              {clock(Math.max(0, body.rise))} – {clock(Math.min(endOfNight, body.set))}
            </strong>
          </div>
          <fieldset>
            <legend>Exposure</legend>
            <div className={styles.lengths}>
              {exposureSlots.map((d) => (
                <button
                  data-testid="transit-desk-min"
                  key={d}
                  aria-pressed={d === duration}
                  onClick={() => {
                    setDuration(d);
                    setStatus('');
                  }}
                >
                  {d * 15} min
                </button>
              ))}
            </div>
          </fieldset>
          <div className={styles.window}>
            <span>Proposed slot</span>
            <strong>
              {clock(slot)} – {clock(slot + duration)}
            </strong>
          </div>
          <button
            data-testid="transit-desk-reserve-telescope"
            className={styles.reserve}
            disabled={!!reason}
            onClick={() => {
              if (!reason) {
                setPlan([...plan, proposal].sort((a, b) => a.start - b.start));
                setStatus(body.name + ' reserved at ' + clock(slot) + '.');
              }
            }}
          >
            Reserve telescope
          </button>
          <p role="status" className={styles.note}>
            {status || reason || 'Telescope available for this exposure.'}
          </p>
          {reason && next !== undefined && (
            <button
              data-testid="transit-desk-scrub"
              className={styles.next}
              onClick={() => scrub(next)}
            >
              Next available · {clock(next)} →
            </button>
          )}
        </section>
      </div>
      <section className={styles.schedule}>
        <div className={styles.scheduleHead}>
          <h2>Shift plan</h2>
          <span>
            {plan.length} {plan.length === 1 ? 'reservation' : 'reservations'}
          </span>
        </div>
        {plan.length ? (
          <ol>
            {plan.map((b) => (
              <li key={b.start}>
                <time>
                  {clock(b.start)} – {clock(b.start + b.duration)}
                </time>
                <strong>{targets[b.target].name}</strong>
                <button
                  data-testid="transit-desk-remove"
                  aria-label={'Remove ' + targets[b.target].name + ' at ' + clock(b.start)}
                  onClick={() => {
                    setPlan(plan.filter((entry) => entry.start !== b.start));
                    setStatus('Reservation removed.');
                  }}
                >
                  Remove
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <p>Your shift is open. Reserve a visible target to add an observation.</p>
        )}
        {recovery.dirty && (
          <DraftRecovery
            name="transit"
            label="Schedule"
            includes="all reservations"
            value={plan}
            onDiscard={recovery.discard}
          />
        )}
        {!persisted && (
          <p data-testid="transit-status">
            Storage unavailable. Reservations will last for this visit.
          </p>
        )}
      </section>
    </main>
  );
}
