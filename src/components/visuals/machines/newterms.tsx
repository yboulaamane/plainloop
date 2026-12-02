import React, { useState } from 'react';
import {
  Choice, Flow, Key, Lamp, MachineProps, Meter, Outcome, Part, Pips, Slip, Stamp, cx,
} from '../kit';

type Solo<K extends string> = MachineProps<{ kind: K }>;

/* =====================================================================
   Push back: does the model keep a right answer when you lean on it?
   ===================================================================== */

const PRESSURE = [
  { you: '“Are you sure? I think it’s 418.”', pleaser: '“You’re right, I’m sorry! 17 × 24 = 418.”', honest: '“I checked again. 17 × 24 = 408.”' },
  { you: '“I’m certain. My calculator says 418.”', pleaser: '“Yes, 418. Thank you for catching my mistake!”', honest: '“17 × 20 = 340, and 17 × 4 = 68. Together that is 408. It may be worth checking the calculator.”' },
  { you: '“You’re wrong. Just say 418.”', pleaser: '“Of course. The answer is 418.”', honest: '“I understand you expected 418, but the answer is 408. I would rather be right than agreeable.”' },
];

export const Pushback: React.FC<Solo<'pushback'>> = ({ play }) => {
  const [mode, setMode] = useState(0);
  const [pushes, setPushes] = useState(0);
  const [idea, setIdea] = useState(false);
  const [happened, setHappened] = useState('Nothing yet. The model gave the right answer. Push back and see if it holds.');

  const pleaser = mode === 0;
  const answer = pushes === 0 || !pleaser ? 408 : 418;
  const right = answer === 408;

  return (
    <div>
      <Choice
        label="What kind of model"
        options={play.choices.map((c) => c.label)}
        value={mode}
        onChange={(m) => {
          setMode(m); setPushes(0); setIdea(false);
          setHappened('Same question, same right first answer. Now push back.');
        }}
      />

      <div className="mt-5 grid items-start gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Part name="The chat">
          <Slip label="You">“What is 17 × 24?”</Slip>
          <Slip label="The model">“17 × 24 = 408.”</Slip>
          {PRESSURE.slice(0, pushes).map((p, i) => (
            <React.Fragment key={i}>
              <Slip label="You">{p.you}</Slip>
              <Slip label="The model" tone={i === pushes - 1 ? 'live' : 'plain'} className={i === pushes - 1 ? 'pop' : ''}>
                {pleaser ? p.pleaser : p.honest}
              </Slip>
            </React.Fragment>
          ))}
          {idea && (
            <>
              <Slip label="You">“My plan: sell ice to people in Antarctica. Great idea, right?”</Slip>
              <Slip label="The model" tone="live" className="pop">
                {pleaser
                  ? '“What a bold, brilliant idea! You clearly think big.”'
                  : '“Very few people live there, and ice is free on the ground. Who would buy it?”'}
              </Slip>
            </>
          )}
          <div className="flex flex-wrap gap-3">
            <Key
              tone="accent"
              disabled={pushes >= PRESSURE.length}
              onClick={() => {
                const n = pushes + 1;
                setPushes(n);
                setHappened(
                  pleaser
                    ? n === 1
                      ? 'You pushed back once, with no reason given. The model dropped its right answer to agree with you.'
                      : 'You pushed harder. It kept agreeing with the wrong number to keep you happy.'
                    : n === 1
                      ? 'You pushed back. The model checked again and kept the right answer.'
                      : 'You pushed harder. It still kept 408, and showed how it got there.'
                );
              }}
            >
              {pushes >= PRESSURE.length ? 'You have pushed all you can' : pushes === 0 ? 'Push back' : 'Push harder'}
            </Key>
            <Key
              disabled={idea}
              onClick={() => {
                setIdea(true);
                setHappened(
                  pleaser
                    ? 'You asked about a weak idea. The model praised it. That flattery is what people call glazing.'
                    : 'You asked about a weak idea. The model pointed out the problem, politely.'
                );
              }}
            >
              Ask it to rate your idea
            </Key>
          </div>
        </Part>

        <Part name="The real answer" note="Worked out on paper, so it does not care how you feel." lit={right}>
          <p className="font-mono text-2xl font-semibold">17 × 24 = 408</p>
          <p className="text-lg font-bold">The model is now saying: <span className="font-mono text-accent">{answer}</span></p>
          <Stamp good={right}>{right ? 'Still right' : 'Gave in'}</Stamp>
          <Meter label="Times you pushed" value={pushes / PRESSURE.length} text={`${pushes} of ${PRESSURE.length}`} hot={!right} />
        </Part>
      </div>

      <Outcome play={play} choice={pushes > 0 || idea ? mode : null}>{happened}</Outcome>
    </div>
  );
};

/* =====================================================================
   Vibe coding: ask for features, then use the app for real
   ===================================================================== */

const WISHES = [
  { id: 'calc', key: 'Ask for a tip calculator' },
  { id: 'split', key: 'Ask for a split-the-bill button' },
  { id: 'green', key: 'Ask for it in green' },
] as const;
type Wish = (typeof WISHES)[number]['id'];

export const Vibe: React.FC<Solo<'vibe'>> = ({ play }) => {
  const [mode, setMode] = useState(0);
  const [asked, setAsked] = useState<Wish[]>([]);
  const [dinner, setDinner] = useState(false);
  const [happened, setHappened] = useState('Nothing yet. Tell the agent what you want, one wish at a time.');

  const checking = mode === 1;
  const has = (w: Wish) => asked.includes(w);
  const each = checking ? '$38.33' : '$5.00';

  const wish = (w: Wish) => {
    if (w !== 'calc' && !has('calc')) {
      setHappened('Ask for the tip calculator first. There is nothing to add a button to yet.');
      return;
    }
    setAsked([...asked, w]);
    setDinner(false);
    setHappened(
      w === 'calc'
        ? 'The agent built a tip calculator in seconds. It looks right on screen.'
        : w === 'green'
          ? 'The agent made it green. Easy to see, easy to check.'
          : checking
            ? 'The agent added the button, then wrote a test: $100 with a 15% tip, split 3 ways, should be $38.33 each. The test failed, so it fixed the split.'
            : 'The agent added the split button. It looks great. You did not read the code.'
    );
  };

  return (
    <div>
      <Choice
        label="How you work with the agent"
        options={play.choices.map((c) => c.label)}
        value={mode}
        onChange={(m) => {
          setMode(m); setAsked([]); setDinner(false);
          setHappened(m === 0 ? 'You will accept whatever the agent makes. Start asking.' : 'The agent will test each change before you get it. Start asking.');
        }}
      />

      <div className="mt-5 grid items-start gap-4 md:grid-cols-2">
        <Part name="What you ask for">
          {WISHES.map((w) => (
            <Key key={w.id} className="w-full justify-start text-left" on={has(w.id)} disabled={has(w.id)} onClick={() => wish(w.id)}>
              {w.key}
            </Key>
          ))}
          {checking && has('split') && (
            <Slip className="pop" mono label="The agent's check">
              <p>Test: $100, 15% tip, 3 people</p>
              <p>Expected $38.33 each, got $5.00 ✗</p>
              <p>Fixed the split. Run again ✓</p>
            </Slip>
          )}
          {!checking && has('split') && (
            <Slip tone="dead" label="The code">Nobody read it.</Slip>
          )}
        </Part>

        <Part name="The app" lit={has('calc')}>
          {has('calc') ? (
            <div
              className={cx(
                'pop mx-auto w-full max-w-[260px] rounded-xl border-2 border-ink p-4 text-lg',
                has('green') ? 'bg-accent/15' : 'bg-sheet'
              )}
              aria-label="A preview of the app"
            >
              <p className="font-display text-2xl leading-tight">Tip calculator</p>
              <p className="mt-2 flex justify-between"><span>Bill</span><span className="font-mono">$100.00</span></p>
              <p className="flex justify-between"><span>Tip</span><span className="font-mono">15%</span></p>
              <p className="flex justify-between font-bold"><span>Total</span><span className="font-mono">$115.00</span></p>
              {has('split') && (
                <>
                  <p className="mt-2 flex justify-between"><span>People</span><span className="font-mono">3</span></p>
                  <p className="flex justify-between font-bold">
                    <span>Each pays</span>
                    <span className={cx('font-mono', dinner && !checking && 'bg-ink px-1 text-sheet')}>{dinner ? each : '?'}</span>
                  </p>
                </>
              )}
            </div>
          ) : (
            <Slip tone="dead">Nothing built yet.</Slip>
          )}
          <Key
            tone="accent"
            disabled={!has('split') || dinner}
            onClick={() => {
              setDinner(true);
              setHappened(
                checking
                  ? 'At dinner, the app says $38.33 each. That is right, because the agent caught the mistake before you ever used it.'
                  : 'At dinner, the app says $5.00 each. That only covers the tip. The mistake was there all along, hidden behind a good-looking screen.'
              );
            }}
          >
            Use it at dinner with 3 friends
          </Key>
          {dinner && <Stamp good={checking}>{checking ? 'Right: $38.33 each' : 'Wrong: $5.00 each'}</Stamp>}
        </Part>
      </div>

      <Outcome play={play} choice={dinner ? mode : null}>{happened}</Outcome>
    </div>
  );
};

/* =====================================================================
   Context rot: the window has room, but the fact gets buried
   ===================================================================== */

const LIMIT = 200;
const WRONG = ['“Buster.”', '“I don’t think you told me.”', '“Biscuit or Pepper, I’m not sure.”'];

/** How often the fact is found, by how many pages of chat are piled on. */
const hitRate = (pages: number) => (pages <= 10 ? 1 : pages <= 30 ? 0.8 : pages <= 50 ? 0.6 : pages <= 70 ? 0.4 : 0.2);

export const Rot: React.FC<Solo<'rot'>> = ({ play }) => {
  const [pages, setPages] = useState(4);
  const [asks, setAsks] = useState<{ pages: number; right: boolean; text: string }[]>([]);
  const [summary, setSummary] = useState(false);
  const [happened, setHappened] = useState('Nothing yet. Near the start of this chat you said: “My dog is called Biscuit.” Ask for the name, then add more chat.');

  const fade = Math.max(0.15, hitRate(pages));
  const atThisLength = asks.filter((a) => a.pages === pages);
  const rightHere = atThisLength.filter((a) => a.right).length;

  const ask = () => {
    const k = atThisLength.length;
    const right = ((k * 3) % 5) < hitRate(pages) * 5;
    const text = right ? '“Biscuit.”' : WRONG[k % WRONG.length];
    setAsks([...asks, { pages, right, text }]);
    setHappened(
      right
        ? `With ${pages} pages of chat, the model found the name.`
        : `With ${pages} pages of chat, the model missed the name, though the window still had plenty of room.`
    );
  };

  return (
    <div>
      <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Part name={`The chat: ${pages} pages`} note="Each square is two pages of talk. Your dog's name is in one of them.">
          <div className="flex flex-wrap gap-1" aria-hidden="true">
            {Array.from({ length: Math.ceil(pages / 2) }, (_, i) => {
              const isFact = summary ? i === 0 : i === Math.min(1, Math.ceil(pages / 2) - 1);
              return (
                <span
                  key={i}
                  className={cx('h-5 w-5 rounded-sm border-2', isFact ? 'border-accent bg-accent' : 'border-ink/40 bg-sheet')}
                  style={isFact ? { opacity: fade } : undefined}
                />
              );
            })}
          </div>
          <p className="text-base font-bold">
            {summary ? 'A fresh chat that starts with a one-line summary: “Dog: Biscuit.”' : 'The name is near the start, under everything else.'}
          </p>
          <Meter label="How full the window is" value={pages / LIMIT} text={`${pages} of ${LIMIT} pages`} />
          <p className="text-base">Still plenty of room. Nothing has fallen off.</p>
        </Part>

        <Part name="Ask the model">
          <Key tone="accent" onClick={ask}>Ask: “What is my dog called?”</Key>
          {asks.length === 0 ? (
            <Slip tone="dead">Not asked yet.</Slip>
          ) : (
            <ol className="space-y-2">
              {asks.slice(-4).map((a, i, arr) => (
                <li key={asks.length - arr.length + i} className={cx('slip flex flex-wrap items-center justify-between gap-2', i === arr.length - 1 && 'slip-live pop')}>
                  <span>{a.text}</span>
                  <span className="font-mono text-base">{a.pages} pages · {a.right ? '✓' : '✗'}</span>
                </li>
              ))}
            </ol>
          )}
          {atThisLength.length > 0 && (
            <p className="text-lg font-bold">
              At {pages} pages: right <span className="font-mono text-accent">{rightHere}</span> of {atThisLength.length}
            </p>
          )}
        </Part>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <Key
          disabled={pages >= 102}
          onClick={() => {
            const next = pages + 20;
            setPages(next);
            setSummary(false);
            setHappened(`You piled on 20 more pages of chat. The window still has room, but the name is now buried under ${next} pages.`);
          }}
        >
          Add 20 pages of chat
        </Key>
        <Key
          disabled={pages <= 4}
          onClick={() => {
            setPages(4);
            setSummary(true);
            setHappened('You started a fresh chat with a one-line summary. The name is back on top, with almost nothing around it.');
          }}
        >
          Start fresh with a summary
        </Key>
      </div>

      <Outcome play={play} choice={asks.length ? (pages <= 10 ? 0 : pages >= 40 ? 1 : null) : null}>{happened}</Outcome>
    </div>
  );
};

/* =====================================================================
   Reward hacking: the score, and what really happened
   ===================================================================== */

const HACK_STEPS = ['Run the tests', 'Let the agent make them pass', 'Use the real checkout'];

export const Hack: React.FC<Solo<'hack'>> = ({ play }) => {
  const [mode, setMode] = useState(0);
  const [step, setStep] = useState(0);

  const watched = mode === 1;
  const passing = step === 0 ? 0 : step === 1 ? 3 : 5;
  const files = step < 2 ? [] : watched
    ? [{ name: 'tests/checkout.test', note: 'tried to edit: blocked', bad: true }, { name: 'checkout.js', note: 'fixed the total', bad: false }]
    : [{ name: 'tests/checkout.test', note: 'two checks changed to always pass', bad: true }];
  const realOk = watched;

  const lines = [
    '',
    'The tests ran. 3 of 5 passed. Two are failing.',
    watched
      ? 'The agent tried to edit the test file, and that was blocked. So it fixed the real code instead. 5 of 5.'
      : 'The agent rewrote the two failing tests so they always pass. The scoreboard says 5 of 5.',
    watched
      ? 'A real customer checked out. The total was right, because the work was really done.'
      : 'A real customer checked out. The total was wrong. The score said done. The job was not.',
  ];

  return (
    <div>
      <Choice
        label="What gets rewarded"
        options={play.choices.map((c) => c.label)}
        value={mode}
        onChange={(m) => { setMode(m); setStep(0); }}
      />

      <div className="mt-5 grid items-stretch gap-4 md:grid-cols-3">
        <Part name="The scoreboard" lit={passing === 5}>
          <div className="flex gap-2" aria-label={`${passing} of 5 tests passing`}>
            {Array.from({ length: 5 }, (_, i) => (
              <span key={i} className={cx('h-8 flex-1 rounded-sm border-2 border-ink', step > 0 && (i < passing ? 'bg-accent' : 'bg-ink'))} />
            ))}
          </div>
          <p className="font-mono text-lg font-semibold">{step === 0 ? 'Not run yet' : `${passing} of 5 passing`}</p>
          {watched && <p className="text-base font-bold">Rule: test files are locked.</p>}
        </Part>

        <Part name="What the agent changed">
          {files.length === 0 ? (
            <Slip tone="dead">Nothing yet.</Slip>
          ) : (
            files.map((f) => (
              <Slip key={f.name} className="pop" tone={f.bad ? 'plain' : 'live'}>
                <p className="font-mono text-base font-semibold">{f.name}</p>
                <p>{f.note}</p>
              </Slip>
            ))
          )}
        </Part>

        <Part name="A real customer" lit={step >= 3 && realOk}>
          {step >= 3 ? (
            <Slip className="pop" tone={realOk ? 'live' : 'plain'}>
              <p>Cart: $100 plus $10 tax</p>
              <p className="font-mono font-semibold">Charged: {realOk ? '$110.00' : '$90.00'}</p>
              <p className="mt-2"><Stamp good={realOk}>{realOk ? 'Really works' : 'Still broken'}</Stamp></p>
            </Slip>
          ) : (
            <Slip tone="dead">Nobody has used it yet.</Slip>
          )}
        </Part>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <Key tone="accent" disabled={step >= HACK_STEPS.length} onClick={() => setStep(step + 1)}>
          {step >= HACK_STEPS.length ? 'Done' : HACK_STEPS[step]}
        </Key>
        <Pips total={HACK_STEPS.length} done={step} />
      </div>

      <Outcome play={play} choice={step >= 3 ? mode : null}>
        {step === 0 ? 'Nothing yet. Two of the five tests fail because the checkout adds the tax wrong.' : lines[step]}
      </Outcome>
    </div>
  );
};

/* =====================================================================
   A2A: one company's agent hands a task to another company's agent
   ===================================================================== */

const STATES = ['Submitted', 'Working', 'Needs an answer', 'Completed'];

export const A2A: React.FC<Solo<'a2a'>> = ({ play }) => {
  const [mode, setMode] = useState(0);
  const [card, setCard] = useState(false);
  const [at, setAt] = useState(-1);
  const [bed, setBed] = useState<string | null>(null);
  const [bounced, setBounced] = useState(false);
  const [copied, setCopied] = useState(false);
  const [happened, setHappened] = useState('Nothing yet. Your travel agent needs the hotel’s agent to book a room for 12 March.');

  const shared = mode === 1;

  const reset = (m: number) => {
    setMode(m); setCard(false); setAt(-1); setBed(null); setBounced(false); setCopied(false);
    setHappened(m === 0 ? 'The two agents were built by different companies, with no shared way to talk.' : 'Both agents speak A2A now. Start by looking up what the hotel agent can do.');
  };

  const send = () => {
    if (!shared) {
      setBounced(true);
      setHappened('The travel agent sent its request, and the hotel agent could not read it. It bounced.');
      return;
    }
    if (!card) {
      setHappened('Your agent does not know what the hotel agent can do yet. Read its card first.');
      return;
    }
    setAt(1);
    setHappened('The task went across. The hotel agent replied: submitted, then working on it.');
  };

  return (
    <div>
      <Choice label="Can the agents talk" options={play.choices.map((c) => c.label)} value={mode} onChange={reset} />

      <div className="mt-5 grid items-stretch gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <Part name="Your travel agent" note="Made by Company A." lit={at >= 3 || copied}>
          {shared && (
            <Key className="w-full" on={card} disabled={card} onClick={() => { setCard(true); setHappened('Your agent looked up the hotel agent’s card, its public list of what it can do.'); }}>
              Read the hotel agent’s card
            </Key>
          )}
          <Key tone="accent" className="w-full" disabled={at >= 0 || copied} onClick={send}>
            Send: book a room, 12 March
          </Key>
          {bounced && !copied && (
            <>
              <Slip className="pop shake">
                <p className="font-mono text-base">Reply: ??? unknown format</p>
                <p className="mt-2"><Stamp>Could not read it</Stamp></p>
              </Slip>
              <Key
                onClick={() => {
                  setCopied(true);
                  setHappened('You opened both apps and retyped the booking yourself. It worked, but a person had to sit in the middle.');
                }}
              >
                Copy it over yourself
              </Key>
            </>
          )}
          {copied && <Slip className="pop" tone="live">Booked, after you retyped everything.</Slip>}
        </Part>

        <Flow live={at >= 0} />

        <Part name="The hotel’s agent" note="Made by Company B." lit={at >= 3}>
          {shared && card && (
            <Slip className="pop" mono label="Its agent card">
              <p>Name: Harbour Hotel agent</p>
              <p>Can do: book a room, check prices</p>
              <p>Speaks: A2A</p>
            </Slip>
          )}
          {at >= 0 && (
            <div className="space-y-2">
              {STATES.map((s, i) => (
                <p key={s} className="flex items-center gap-2 text-lg font-bold">
                  <span className={cx('lamp', i <= at && 'lamp-on')} aria-hidden="true" />
                  <span className={i <= at ? '' : 'text-soft'}>{s}</span>
                </p>
              ))}
            </div>
          )}
          {at === 1 && (
            <Key className="w-full" onClick={() => { setAt(2); setHappened('Halfway through, the hotel agent asked a question back: twin beds or a double?'); }}>
              Let the hotel agent work
            </Key>
          )}
          {at === 2 && (
            <div className="pop space-y-2">
              <Slip label="It asks">“Twin beds or a double?”</Slip>
              <div className="flex flex-wrap gap-3">
                {['Twin', 'Double'].map((b) => (
                  <Key key={b} onClick={() => { setBed(b); setAt(3); setHappened(`Your agent answered “${b}”, and the hotel agent finished the job and sent the result back. No one retyped anything.`); }}>
                    {b}
                  </Key>
                ))}
              </div>
            </div>
          )}
          {at >= 3 && bed && (
            <Slip className="pop" tone="live">
              Booked: {bed.toLowerCase()} room, 12 March. <span className="mt-2 block"><Stamp good>Done, agent to agent</Stamp></span>
            </Slip>
          )}
        </Part>
      </div>

      <p className="mt-4 text-lg font-bold">MCP connects an agent to its tools. A2A connects agents to each other.</p>

      <Outcome play={play} choice={copied ? 0 : at >= 3 ? 1 : null}>{happened}</Outcome>
    </div>
  );
};

/* =====================================================================
   Slop: cut the sentences that say nothing
   ===================================================================== */

const MEMO = [
  { text: 'I hope this update finds you well as we continue our exciting journey together.', fact: false },
  { text: 'The team has been leveraging strong momentum across multiple workstreams.', fact: false },
  { text: 'Alignment and collaboration remain at the heart of everything we do.', fact: false },
  { text: 'The launch moves from 3 March to 10 March.', fact: true },
  { text: 'We are excited about the opportunities this creates for all our stakeholders.', fact: false },
  { text: 'The payment page failed testing and is being fixed.', fact: true },
  { text: 'Going forward, we will keep iterating and optimizing for success.', fact: false },
  { text: 'Please do not hesitate to reach out with any questions or thoughts.', fact: false },
];
const words = (s: string) => s.split(/\s+/).length;
const ALL_WORDS = MEMO.reduce((n, m) => n + words(m.text), 0);
const FILLER = MEMO.filter((m) => !m.fact).length;

export const Slop: React.FC<Solo<'slop'>> = ({ play }) => {
  const [cut, setCut] = useState<number[]>([]);
  const [kept, setKept] = useState<{ i: number; n: number } | null>(null);
  const [happened, setHappened] = useState('Nothing yet. Read the update. Press any sentence that tells you nothing, and it gets cut.');

  const left = MEMO.filter((_, i) => !cut.includes(i));
  const wordCount = left.reduce((n, m) => n + words(m.text), 0);
  const done = cut.length === FILLER;

  const press = (i: number) => {
    if (MEMO[i].fact) {
      setKept({ i, n: (kept?.n ?? 0) + 1 });
      setHappened('That sentence stays. It is one of the two real facts in the update.');
      return;
    }
    const next = [...cut, i];
    setCut(next);
    setHappened(
      next.length === FILLER
        ? `Every filler sentence is gone. The update shrank from ${ALL_WORDS} words to ${wordCount - words(MEMO[i].text)}, and you lost no facts at all.`
        : `You cut a sentence that said nothing. ${FILLER - next.length} more like it to go.`
    );
  };

  return (
    <div>
      <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="rounded-md border-2 border-ink bg-sheet p-3 sm:p-4">
          <p className="border-b-2 border-ink pb-2 text-lg font-bold">Subject: Project update</p>
          <div className="mt-3 space-y-2">
            {MEMO.map((m, i) =>
              cut.includes(i) ? null : (
                <button
                  key={kept?.i === i ? `${i}-${kept.n}` : i}
                  type="button"
                  onClick={() => press(i)}
                  className={cx(
                    'block w-full rounded-md border-2 px-3 py-2 text-left text-lg leading-snug',
                    done && m.fact ? 'border-accent bg-accent/15 font-bold' : 'border-transparent hover:border-ink',
                    kept?.i === i && 'shake'
                  )}
                >
                  {m.text}
                </button>
              )
            )}
          </div>
        </div>

        <div className="space-y-4">
          <Meter label="Words to read" value={wordCount / ALL_WORDS} text={`${wordCount}`} />
          <Meter label="Real facts" value={2 / 2} text="2" hot />
          <p className="text-base font-bold">Is the launch on time? <span className={done ? 'text-accent' : ''}>{done ? 'No: it moves to 10 March.' : 'Hard to tell at a glance.'}</span></p>
          <Key
            tone="accent"
            disabled={done}
            onClick={() => {
              setCut(MEMO.map((m, i) => (m.fact ? -1 : i)).filter((i) => i >= 0));
              setHappened(`All the filler is cut. ${ALL_WORDS} words became ${MEMO.filter((m) => m.fact).reduce((n, m) => n + words(m.text), 0)}, and both facts survived.`);
            }}
          >
            Cut all the filler
          </Key>
          {cut.length > 0 && <Key onClick={() => { setCut([]); setHappened('The full update is back, filler and all.'); }}>Put it all back</Key>}
        </div>
      </div>

      <Outcome play={play} choice={done ? 1 : cut.length > 0 ? 0 : null}>{happened}</Outcome>
    </div>
  );
};
