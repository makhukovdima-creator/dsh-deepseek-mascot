/**
 * Client half of the DeepSeek mascot.
 *
 * The whale is the official mark. It floats, blinks nothing but leans toward
 * the pointer, can be dragged anywhere, right-clicked for its menu, and reacts
 * to the active Session: it dives while the agent works, perks up when the
 * conversation waits for the user, and jumps when a turn completes. The menu
 * also shows the balance and switches the skin (white, blue, black).
 */
window.__ModuleLoader__.load({
  id: 'dsh-deepseek-mascot',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const NAMESPACE = 'deepseek-mascot';
    const BALANCE_ENDPOINT = '/plugin-api/api-balance';
    const POS_KEY = 'dsh-mascot-pos';
    const SKIN_KEY = 'dsh-mascot-skin';
    const ART_SIZE = 84;

    const SKINS = {
      white: { fill: '#FFFFFF', stroke: '#000000' },
      blue: { fill: '#4D6BFE', stroke: '#12235F' },
      black: { fill: '#141414', stroke: '#6C86FF' },
    };
    const SKIN_ORDER = ['white', 'blue', 'black'];

    const IDLE_PHRASES = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
    const BUSY_PHRASES = ['b1', 'b2', 'b3'];
    const DONE_PHRASES = ['d1', 'd2'];
    const WAIT_PHRASES = ['a1'];
    const WORRIED_PHRASES = ['wr1', 'wr2'];

    /** Official DeepSeek whale, in its own 26.634 × 19.6 coordinate box. */
    const WHALE =
      'M26.5174 3.39471C26.235 3.2567 26.1137 3.52006 25.9487 3.65346C25.8923 3.69659 25.8446 3.75294 ' +
      '25.7969 3.80469C25.3846 4.24516 24.9027 4.53439 24.2737 4.49989C23.3536 4.44814 22.5682 4.73737 ' +
      '21.8735 5.44119C21.7258 4.57349 21.2353 4.0554 20.4889 3.72304C20.0985 3.55054 19.7034 3.37746 ' +
      '19.4297 3.00197C19.2388 2.73459 19.1865 2.43673 19.091 2.14289C19.0301 1.96579 18.9697 1.78466 ' +
      '18.7656 1.75418C18.5442 1.71968 18.4574 1.90541 18.3705 2.06067C18.0232 2.69549 17.8887 3.39471 ' +
      '17.9019 4.10313C17.9324 5.6965 18.6051 6.96556 19.9421 7.86834C20.0939 7.97184 20.133 8.07535 ' +
      '20.0852 8.22658C19.9938 8.53766 19.8857 8.83955 19.7903 9.15063C19.7293 9.34901 19.6384 9.39271 ' +
      '19.4257 9.30588C18.692 8.9994 18.0583 8.54571 17.4982 7.99772C16.5477 7.07827 15.6881 6.06336 ' +
      '14.6162 5.26869C14.3644 5.08296 14.1125 4.91045 13.8521 4.746C12.7584 3.68394 13.9952 2.81164 ' +
      '14.2816 2.70814C14.5812 2.60003 14.3857 2.22857 13.4179 2.23317C12.4502 2.2372 11.5646 2.56151 ' +
      '10.4359 2.99335C10.2708 3.05832 10.0972 3.10547 9.91951 3.14457C8.8954 2.95022 7.83162 2.90709 ' +
      '6.72069 3.03245C4.62877 3.26533 2.95777 4.25436 1.72954 5.94261C0.254043 7.97184 -0.0932678 10.2777 ' +
      '0.33167 12.6824C0.778458 15.2171 2.07225 17.3153 4.06008 18.9558C6.12152 20.6567 8.49577 21.4905 ' +
      '11.2047 21.3306C12.8498 21.2358 14.6812 21.0155 16.7473 19.2669C17.2682 19.5262 17.8151 19.6297 ' +
      '18.7219 19.7074C19.4205 19.7723 20.0933 19.6729 20.6143 19.5648C21.4302 19.3923 21.3739 18.6367 ' +
      '21.0789 18.4981C18.6874 17.3843 19.2124 17.8374 18.7351 17.4706C19.9501 16.033 21.8063 13.4776 ' +
      '22.379 9.99821C22.4353 9.61409 22.5072 9.073 22.4986 8.76192C22.494 8.57216 22.5377 8.49856 ' +
      '22.7545 8.47671C23.3536 8.40771 23.935 8.24383 24.4692 7.94999C26.0188 7.10357 26.6439 5.71318 ' +
      '26.7911 4.04678C26.8129 3.79204 26.7865 3.52869 26.5174 3.39471ZM13.0143 18.3946C10.6964 16.5724 ' +
      '9.5722 15.9726 9.10816 15.9985C8.67402 16.0244 8.75222 16.5212 8.84768 16.8449C8.94773 17.1646 ' +
      '9.07768 17.3849 9.25996 17.6655C9.38589 17.8512 9.47272 18.1272 9.13404 18.3348C8.38766 18.7965 ' +
      '7.08985 18.1796 7.0289 18.1491C5.51833 17.2595 4.25559 16.0853 3.36546 14.4793C2.50581 12.9337 ' +
      '2.0067 11.2753 1.92447 9.50542C1.90262 9.07818 2.02855 8.92695 2.45406 8.84932C3.01413 8.74582 ' +
      '3.59144 8.72397 4.15093 8.80619C6.51656 9.15178 8.53027 10.2092 10.2185 11.8848C11.1822 12.8388 ' +
      '11.9114 13.979 12.6623 15.0929C13.461 16.2757 14.3201 17.4027 15.4144 18.3268C15.8008 18.6505 ' +
      '16.109 18.8966 16.404 19.0783C15.5144 19.1778 14.0297 19.1991 13.0143 18.3958V18.3946ZM14.1252 ' +
      '11.2489C14.1252 11.0591 14.277 10.9079 14.4679 10.9079C14.511 10.9079 14.5501 10.9165 14.5852 ' +
      '10.9292C14.6329 10.9464 14.6766 10.9723 14.7111 11.0114C14.7721 11.0718 14.8066 11.158 14.8066 ' +
      '11.2489C14.8066 11.4386 14.6548 11.5899 14.4639 11.5899C14.273 11.5899 14.1252 11.4386 14.1252 ' +
      '11.2489ZM17.5759 13.0188C17.3545 13.1096 17.1331 13.1873 16.9203 13.1959C16.5903 13.2131 16.2303 ' +
      '13.0791 16.0348 12.9153C15.7312 12.6605 15.5139 12.5179 15.423 12.0734C15.3839 11.8837 15.4057 ' +
      '11.5899 15.4402 11.4214C15.5185 11.0585 15.4316 10.8257 15.1757 10.614C14.9676 10.4415 14.7025 ' +
      '10.3938 14.4115 10.3938C14.3029 10.3938 14.2034 10.3461 14.1292 10.3076C14.0079 10.2472 13.9078 ' +
      '10.096 14.0033 9.91023C14.0338 9.84985 14.1815 9.70322 14.216 9.67734C14.6111 9.45251 15.0665 ' +
      '9.52612 15.488 9.6946C15.8784 9.85445 16.174 10.1477 16.5989 10.5623C17.033 11.0631 17.1112 ' +
      '11.2011 17.3585 11.5772C17.554 11.871 17.7317 12.1729 17.8536 12.5185C17.9272 12.7341 17.8317 ' +
      '12.9107 17.5759 13.0188Z';

    /** Places that 26.634 × 19.6 box inside the 100 × 100 mascot viewBox. */
    const WHALE_TRANSFORM = 'translate(7.49 26.48) scale(3.154)';

    const DICTS = {
      en: {
        label: 'DeepSeek mascot',
        hint: 'Say hi to the whale',
        p1: "Hi! I'm the DeepSeek whale.",
        p2: 'Read the diff before you commit.',
        p3: 'Need a second opinion? Ask me.',
        p4: 'One more refactor, then tea.',
        p5: 'I keep an eye on your tokens.',
        p6: 'Click me again — I like jumping.',
        b1: 'Working on it…',
        b2: 'Diving into the task.',
        b3: 'Hold on, thinking.',
        d1: 'Done! Nice one.',
        d2: 'That turn is finished.',
        a1: 'The conversation is waiting for you.',
        w1: 'Money on the key is running low.',
        w2: 'Topped up — thank you!',
        wr1: 'My wallet is getting thin.',
        wr2: 'Maybe top up before the next big task?',
        balance: 'Show balance',
        'balance-failed': 'Balance is unavailable.',
        skin: 'Look',
        white: 'White',
        blue: 'Blue',
        black: 'Black',
        hide: 'Hide',
      },
      ru: {
        label: 'Маскот DeepSeek',
        hint: 'Поздоровайся с китом',
        p1: 'Привет! Я кит DeepSeek.',
        p2: 'Прочитай diff перед коммитом.',
        p3: 'Нужно второе мнение? Спроси меня.',
        p4: 'Ещё один рефакторинг — и чай.',
        p5: 'Я присматриваю за твоими токенами.',
        p6: 'Нажми ещё раз — я люблю прыгать.',
        b1: 'Работаю…',
        b2: 'Ныряю в задачу.',
        b3: 'Секунду, думаю.',
        d1: 'Готово! Отличная работа.',
        d2: 'Ход завершён.',
        a1: 'Диалог ждёт твоего ответа.',
        w1: 'Денег на ключе осталось мало.',
        w2: 'Пополнили — спасибо!',
        wr1: 'У меня худеет кошелёк.',
        wr2: 'Может, пополнишь до следующей большой задачи?',
        balance: 'Показать баланс',
        'balance-failed': 'Баланс недоступен.',
        skin: 'Вид',
        white: 'Белый',
        blue: 'Синий',
        black: 'Чёрный',
        hide: 'Скрыть',
      },
    };

    function fallbackTranslate(key) {
      const value = DICTS.en[key];
      return value === undefined ? key : value;
    }

    /** The mascot speaks Russian regardless of the interface language. */
    function russianTranslate(key) {
      if (DICTS.ru[key] !== undefined) return DICTS.ru[key];
      return fallbackTranslate(key);
    }

    const SYMBOLS = { CNY: '¥', USD: '$' };

    function money(currency, amount) {
      if (amount === undefined || amount === null) return '';
      const symbol = SYMBOLS[currency];
      return symbol ? symbol + String(amount) : String(amount) + ' ' + currency;
    }

    function readStored(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        if (!raw) return fallback;
        return JSON.parse(raw);
      } catch {
        return fallback;
      }
    }

    function writeStored(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Storage may be unavailable; the mascot still works for this page.
      }
    }

    function clampPosition(position) {
      const size = ART_SIZE + 8;
      const maxX = Math.max(0, window.innerWidth - size);
      const maxY = Math.max(0, window.innerHeight - size);
      return {
        x: Math.min(Math.max(0, Number(position.x) || 0), maxX),
        y: Math.min(Math.max(0, Number(position.y) || 0), maxY),
      };
    }

    const CSS = [
      '.dsh-mascot-root{position:fixed;right:2px;bottom:18px;z-index:60;',
      'display:flex;flex-direction:column;align-items:flex-end;pointer-events:none;}',
      '.dsh-mascot{pointer-events:auto;display:block;margin:0;padding:0;border:0;',
      'border-radius:50%;background:transparent;line-height:0;cursor:grab;touch-action:none;',
      '-webkit-tap-highlight-color:transparent;}',
      '.dsh-mascot:active{cursor:grabbing;}',
      '.dsh-mascot:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:4px;}',
      '.dsh-mascot__art{transition:transform .2s ease-out;}',
      '.dsh-mascot:hover .dsh-mascot__art{transform:translateY(-2px);}',
      '.dsh-mascot__lean{transform-box:fill-box;transform-origin:50% 70%;',
      'transform:translateX(var(--lean-x,0px)) rotate(var(--lean-tilt,0deg));',
      'transition:transform .18s ease-out;}',
      '.dsh-mascot__body{transform-box:fill-box;transform-origin:50% 85%;',
      'animation:dsh-mascot-bob 3.6s ease-in-out infinite;}',
      '.dsh-mascot__spout{transform-box:fill-box;transform-origin:center bottom;',
      'animation:dsh-mascot-spout 6.5s ease-in-out infinite;}',
      '.dsh-mascot.is-busy .dsh-mascot__body{animation-duration:1.7s;}',
      '.dsh-mascot.is-busy .dsh-mascot__spout{animation-duration:2.4s;}',
      '.dsh-mascot.is-attentive .dsh-mascot__body{animation-duration:2.2s;}',
      '.dsh-mascot.is-done .dsh-mascot__body{animation-duration:2.6s;}',
      '.dsh-mascot.is-hopping .dsh-mascot__body{animation:dsh-mascot-hop .55s ease-out;}',
      '.dsh-mascot.is-spinning .dsh-mascot__art{animation:dsh-mascot-spin .75s ease-in-out;}',
      '.dsh-mascot.is-worried .dsh-mascot__art{animation:dsh-mascot-worry 3s ease-in-out infinite;}',
      '.dsh-mascot-bubble{pointer-events:none;position:relative;margin-bottom:6px;',
      'max-width:230px;padding:8px 11px;border:1px solid var(--dsw-alias-border-l1);',
      'border-radius:12px;background:var(--dsw-alias-bg-overlay);',
      'color:var(--dsw-alias-label-primary);font-size:12.5px;line-height:1.4;',
      'text-align:left;animation:dsh-mascot-bubble-in .16s ease-out;}',
      ".dsh-mascot-bubble::after{content:'';position:absolute;right:24px;bottom:-5px;",
      'width:8px;height:8px;background:var(--dsw-alias-bg-overlay);',
      'border-right:1px solid var(--dsw-alias-border-l1);',
      'border-bottom:1px solid var(--dsw-alias-border-l1);transform:rotate(45deg);}',
      '.dsh-mascot-menu{pointer-events:auto;position:absolute;right:0;bottom:calc(100% + 8px);',
      'min-width:176px;padding:4px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;',
      'background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);',
      'font-size:12.5px;line-height:1.3;animation:dsh-mascot-bubble-in .14s ease-out;}',
      '.dsh-mascot-menu__label{padding:6px 8px 4px;color:var(--dsw-alias-label-secondary);',
      'font-size:11px;text-transform:uppercase;letter-spacing:.04em;}',
      '.dsh-mascot-menu__item{display:flex;align-items:center;justify-content:space-between;gap:8px;',
      'width:100%;padding:6px 8px;border:0;border-radius:6px;background:transparent;',
      'color:inherit;font:inherit;text-align:left;cursor:pointer;}',
      '.dsh-mascot-menu__item:hover,.dsh-mascot-menu__item:focus-visible{',
      'background:var(--dsw-alias-bg-layer-2);outline:none;}',
      '.dsh-mascot-menu__check{color:var(--dsw-alias-brand-primary);font-weight:600;}',
      '.dsh-mascot-menu__sep{height:1px;margin:4px 6px;background:var(--dsw-alias-border-l1);}',
      '@keyframes dsh-mascot-bob{0%,100%{transform:translateY(0) rotate(0)}',
      '50%{transform:translateY(-4px) rotate(-1.6deg)}}',
      '@keyframes dsh-mascot-hop{0%{transform:translateY(0) scale(1,1)}',
      '22%{transform:translateY(-17px) scale(.97,1.05) rotate(-3deg)}',
      '52%{transform:translateY(0) scale(1.04,.94) rotate(1.5deg)}',
      '72%{transform:translateY(-5px) scale(1,1)}100%{transform:translateY(0) scale(1,1)}}',
      '@keyframes dsh-mascot-spout{0%,64%,100%{opacity:0;transform:translateY(4px) scale(.7)}',
      '70%,82%{opacity:1;transform:translateY(0) scale(1)}90%{opacity:0;transform:translateY(-3px) scale(1.08)}}',
      '@keyframes dsh-mascot-spin{0%{transform:rotate(0) scale(1)}',
      '50%{transform:rotate(180deg) scale(1.06)}100%{transform:rotate(360deg) scale(1)}}',
      '@keyframes dsh-mascot-worry{0%,100%{transform:translateX(0) rotate(0)}',
      '25%{transform:translateX(-1px) rotate(-1deg)}75%{transform:translateX(1px) rotate(1deg)}}',
      '@keyframes dsh-mascot-bubble-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}',
      '@media (prefers-reduced-motion:reduce){.dsh-mascot__body,.dsh-mascot__spout',
      '{animation:none}.dsh-mascot.is-hopping .dsh-mascot__body,.dsh-mascot.is-spinning .dsh-mascot__art',
      '{animation:none}.dsh-mascot__lean{transition:none}}',
      '@media (max-width:640px){.dsh-mascot-root{right:4px;bottom:96px}',
      '.dsh-mascot__art{width:64px;height:64px}}',
    ].join('');

    /**
     * Reads the active Session's status without owning any UI. Rendered only
     * when the Slot supplies the status hooks, so their absence cannot crash
     * the mascot.
     */
    function StatusProbe({ hooks, onChange }) {
      const mainId = hooks.useSessions((state) => {
        const byId = state && state.byId;
        if (!byId) return undefined;
        for (const key of Object.keys(byId)) {
          const entry = byId[key];
          if (entry && entry.retainedBy && entry.retainedBy.mainView > 0) return key;
        }
        return undefined;
      });
      const status = hooks.useSessionStatus((map) =>
        mainId === undefined || !map || typeof map.get !== 'function' ? undefined : map.get(mainId),
      );
      const running = Boolean(status && status.running);
      const pending = Boolean(status && status.pendingInteraction !== undefined);
      const done = Boolean(status && status.completionUnread);
      React.useEffect(() => {
        onChange({ running, pending, done });
      }, [running, pending, done, onChange]);
      return null;
    }

    function createMascot(locale, i18n) {
      function useTranslate() {
        const [, force] = React.useState(0);
        React.useEffect(() => {
          if (!locale || typeof locale.subscribe !== 'function') return undefined;
          return locale.subscribe(() => force((revision) => revision + 1));
        }, []);
        return i18n.t;
      }

      return function DeepSeekMascot(props) {
        const t = useTranslate();
        const [bubble, setBubble] = React.useState(null);
        const [hopping, setHopping] = React.useState(false);
        const [spinning, setSpinning] = React.useState(false);
        const [menu, setMenu] = React.useState(null);
        const [hidden, setHidden] = React.useState(false);
        const [skin, setSkin] = React.useState(() => {
          const stored = readStored(SKIN_KEY, 'white');
          return SKINS[stored] ? stored : 'white';
        });
        const [position, setPosition] = React.useState(() => {
          const stored = readStored(POS_KEY, null);
          return stored && typeof stored.x === 'number' && typeof stored.y === 'number'
            ? clampPosition(stored)
            : null;
        });
        const [session, setSession] = React.useState({ running: false, pending: false, done: false });
        const [lowBalance, setLowBalance] = React.useState(false);
        const [desktopPet, setDesktopPet] = React.useState(false);

        // One whale at a time: while the desktop pet is shown, the in-window
        // mascot steps aside so they never duplicate each other.
        React.useEffect(() => {
          let alive = true;
          const load = () => {
            fetch('/plugin-api/pet', { headers: { accept: 'application/json' }, cache: 'no-store' })
              .then((response) => response.json())
              .then((data) => {
                if (alive && data && data.ok) setDesktopPet(Boolean(data.state && data.state.visible));
              })
              .catch(() => {});
          };
          load();
          const timer = window.setInterval(load, 4000);
          return () => {
            alive = false;
            window.clearInterval(timer);
          };
        }, []);
        const rootRef = React.useRef(null);
        const buttonRef = React.useRef(null);
        const timers = React.useRef([]);
        const lastPhrase = React.useRef(null);
        const drag = React.useRef(null);
        const suppressClick = React.useRef(false);
        const prevBalance = React.useRef({ total: null, low: false });
        const lastBalanceText = React.useRef(null);

        const clearTimers = React.useCallback(() => {
          for (const id of timers.current) window.clearTimeout(id);
          timers.current = [];
        }, []);

        React.useEffect(() => clearTimers, [clearTimers]);

        const showBubble = React.useCallback(
          (entry, duration) => {
            clearTimers();
            setBubble(entry);
            timers.current.push(window.setTimeout(() => setBubble(null), duration || 4200));
          },
          [clearTimers],
        );

        const hop = React.useCallback(() => {
          setHopping(true);
          timers.current.push(window.setTimeout(() => setHopping(false), 560));
        }, []);

        const pickPhrase = React.useCallback((list) => {
          let key = list[Math.floor(Math.random() * list.length)];
          if (key === lastPhrase.current && list.length > 1) {
            key = list[(list.indexOf(key) + 1) % list.length];
          }
          lastPhrase.current = key;
          return key;
        }, []);

        const worried = lowBalance && !session.running;
        const mood = session.running
          ? 'is-busy'
          : session.pending
            ? 'is-attentive'
            : worried
              ? 'is-worried'
              : session.done
                ? 'is-done'
                : 'is-idle';

        // The desktop pet mirrors the in-window mood so both are the same whale.
        const petMood = session.running
          ? 'busy'
          : worried
            ? 'worried'
            : session.done
              ? 'done'
              : 'idle';
        const lastPetMood = React.useRef(null);
        React.useEffect(() => {
          if (!desktopPet) return;
          if (lastPetMood.current === petMood) return;
          lastPetMood.current = petMood;
          fetch('/plugin-api/pet', {
            method: 'POST',
            headers: { 'content-type': 'application/json', accept: 'application/json' },
            body: JSON.stringify({ mood: petMood }),
          }).catch(() => {});
        }, [desktopPet, petMood]);

        const react = React.useCallback(() => {
          const list = session.pending
            ? WAIT_PHRASES
            : session.running
              ? BUSY_PHRASES
              : lowBalance
                ? WORRIED_PHRASES
                : IDLE_PHRASES;
          showBubble({ key: pickPhrase(list) });
          hop();
        }, [session.pending, session.running, lowBalance, showBubble, hop, pickPhrase]);

        React.useEffect(() => {
          let alive = true;
          const loadBalance = async () => {
            try {
              const response = await fetch(BALANCE_ENDPOINT, {
                headers: { accept: 'application/json' },
                cache: 'no-store',
              });
              const data = await response.json();
              if (!alive || !data || !data.ok) return;
              const funded = (data.wallets || []).filter((wallet) => Number(wallet.total) > 0);
              const total = funded.reduce((sum, wallet) => sum + Number(wallet.total), 0);
              const low = funded.length > 0 && funded.some((wallet) => Number(wallet.total) < 5);
              const previous = prevBalance.current;
              prevBalance.current = { total, low };
              setLowBalance(low);
              if (funded.length > 0) {
                const text = funded
                  .map((wallet) => {
                    const symbol = wallet.currency === 'CNY' ? '¥' : wallet.currency === 'USD' ? '$' : '';
                    return symbol ? symbol + wallet.total : wallet.total + ' ' + wallet.currency;
                  })
                  .join(' · ');
                if (lastBalanceText.current !== text) {
                  lastBalanceText.current = text;
                  fetch('/plugin-api/pet', {
                    method: 'POST',
                    headers: { 'content-type': 'application/json', accept: 'application/json' },
                    body: JSON.stringify({ balance: text }),
                  }).catch(() => {});
                }
              }
              if (previous.total !== null && total > previous.total + 0.5) {
                showBubble({ key: 'w2' });
                hop();
              } else if (!previous.low && low && previous.total !== null) {
                showBubble({ key: 'w1' });
                hop();
              }
            } catch {
              // The balance is optional for the mascot.
            }
          };
          loadBalance();
          const timer = window.setInterval(loadBalance, 300000);
          return () => {
            alive = false;
            window.clearInterval(timer);
          };
        }, [showBubble, hop]);

        const previousDone = React.useRef(false);
        React.useEffect(() => {
          if (session.done && !previousDone.current) {
            showBubble({ key: pickPhrase(DONE_PHRASES) });
            hop();
          }
          previousDone.current = session.done;
        }, [session.done, showBubble, hop, pickPhrase]);

        const handleStatus = React.useCallback((next) => {
          setSession((previous) =>
            previous.running === next.running &&
            previous.pending === next.pending &&
            previous.done === next.done
              ? previous
              : next,
          );
        }, []);

        React.useEffect(() => {
          let frame = 0;
          const onMove = (event) => {
            if (frame) return;
            frame = window.requestAnimationFrame(() => {
              frame = 0;
              const button = buttonRef.current;
              if (!button) return;
              const rect = button.getBoundingClientRect();
              if (!rect.width) return;
              const centerX = rect.left + rect.width / 2;
              const normX = Math.max(-1, Math.min(1, (event.clientX - centerX) / 220));
              button.style.setProperty('--lean-tilt', (normX * 4).toFixed(2) + 'deg');
              button.style.setProperty('--lean-x', (normX * 2).toFixed(1) + 'px');
            });
          };
          window.addEventListener('pointermove', onMove, { passive: true });
          return () => {
            window.removeEventListener('pointermove', onMove);
            if (frame) window.cancelAnimationFrame(frame);
          };
        }, []);

        React.useEffect(() => {
          const onResize = () => setPosition((current) => (current ? clampPosition(current) : current));
          window.addEventListener('resize', onResize);
          return () => window.removeEventListener('resize', onResize);
        }, []);

        React.useEffect(() => {
          if (!menu) return undefined;
          const onKey = (event) => {
            if (event.key === 'Escape') setMenu(null);
          };
          const onPointerDown = (event) => {
            const root = rootRef.current;
            if (root && !root.contains(event.target)) setMenu(null);
          };
          document.addEventListener('keydown', onKey);
          document.addEventListener('pointerdown', onPointerDown, true);
          return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('pointerdown', onPointerDown, true);
          };
        }, [menu]);

        const onPointerDown = (event) => {
          if (event.button !== 0) return;
          const root = rootRef.current;
          const rect = (root || event.currentTarget).getBoundingClientRect();
          drag.current = {
            active: true,
            moved: false,
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            originX: rect.left,
            originY: rect.top,
          };
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            // Pointer capture is best-effort.
          }
        };

        const onPointerMove = (event) => {
          const current = drag.current;
          if (!current || !current.active) return;
          const dx = event.clientX - current.startX;
          const dy = event.clientY - current.startY;
          if (!current.moved && Math.hypot(dx, dy) < 5) return;
          current.moved = true;
          setMenu(null);
          setPosition(clampPosition({ x: current.originX + dx, y: current.originY + dy }));
        };

        const onPointerUp = (event) => {
          const current = drag.current;
          if (!current) return;
          current.active = false;
          try {
            event.currentTarget.releasePointerCapture(event.pointerId);
          } catch {
            // Release is best-effort.
          }
          if (current.moved) {
            suppressClick.current = true;
            window.setTimeout(() => {
              suppressClick.current = false;
            }, 400);
            setPosition((value) => {
              if (value) writeStored(POS_KEY, value);
              return value;
            });
          }
          drag.current = null;
        };

        const onClick = (event) => {
          if (suppressClick.current) {
            suppressClick.current = false;
            return;
          }
          if (event.detail >= 2) {
            setBubble(null);
            setSpinning(true);
            clearTimers();
            timers.current.push(window.setTimeout(() => setSpinning(false), 780));
            return;
          }
          react();
        };

        const onContextMenu = (event) => {
          event.preventDefault();
          if (drag.current && drag.current.moved) return;
          setMenu((value) => (value ? null : { at: Date.now() }));
        };

        const showBalance = React.useCallback(async () => {
          setMenu(null);
          try {
            const response = await fetch(BALANCE_ENDPOINT, {
              headers: { accept: 'application/json' },
              cache: 'no-store',
            });
            const data = await response.json();
            const wallets = data && data.ok && Array.isArray(data.wallets) ? data.wallets : [];
            const text = wallets.map((wallet) => money(wallet.currency, wallet.total)).filter(Boolean).join(' · ');
            showBubble({ text: text || t('balance-failed') });
          } catch {
            showBubble({ text: t('balance-failed') });
          }
        }, [showBubble, t]);

        const chooseSkin = (id) => {
          setSkin(id);
          writeStored(SKIN_KEY, id);
          setMenu(null);
          // The desktop pet wears the same skin, so both stay one whale.
          fetch('/plugin-api/pet', {
            method: 'POST',
            headers: { 'content-type': 'application/json', accept: 'application/json' },
            body: JSON.stringify({ skin: id }),
          }).catch(() => {});
        };

        if (hidden || desktopPet) return null;

        const palette = SKINS[skin] || SKINS.white;
        const hooks =
          props && props.useSessions && props.useSessionStatus
            ? { useSessions: props.useSessions, useSessionStatus: props.useSessionStatus }
            : undefined;

        const rootStyle = position
          ? { left: position.x + 'px', top: position.y + 'px', right: 'auto', bottom: 'auto' }
          : undefined;

        const bubbleText = bubble ? (bubble.text !== undefined ? bubble.text : t(bubble.key)) : '';

        return h(
          'div',
          { className: 'dsh-mascot-root', ref: rootRef, style: rootStyle },
          h('style', { key: 'style' }, CSS),
          hooks ? h(StatusProbe, { key: 'status', hooks, onChange: handleStatus }) : null,
          bubble
            ? h('div', { key: 'bubble', className: 'dsh-mascot-bubble', role: 'status' }, bubbleText)
            : null,
          menu
            ? h(
                'div',
                { key: 'menu', className: 'dsh-mascot-menu', role: 'menu' },
                h('div', { className: 'dsh-mascot-menu__label' }, t('skin')),
                SKIN_ORDER.map((id) =>
                  h(
                    'button',
                    {
                      key: id,
                      type: 'button',
                      role: 'menuitemradio',
                      'aria-checked': skin === id,
                      className: 'dsh-mascot-menu__item',
                      onClick: () => chooseSkin(id),
                    },
                    h('span', null, t(id)),
                    skin === id ? h('span', { className: 'dsh-mascot-menu__check' }, '✓') : null,
                  ),
                ),
                h('div', { key: 'sep', className: 'dsh-mascot-menu__sep' }),
                h(
                  'button',
                  {
                    type: 'button',
                    role: 'menuitem',
                    className: 'dsh-mascot-menu__item',
                    onClick: showBalance,
                  },
                  t('balance'),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    role: 'menuitem',
                    className: 'dsh-mascot-menu__item',
                    onClick: () => {
                      setMenu(null);
                      setHidden(true);
                    },
                  },
                  t('hide'),
                ),
              )
            : null,
          h(
            'button',
            {
              key: 'mascot',
              ref: buttonRef,
              type: 'button',
              className:
                'dsh-mascot ' +
                mood +
                (hopping ? ' is-hopping' : '') +
                (spinning ? ' is-spinning' : ''),
              'aria-label': t('label'),
              title: t('hint'),
              onClick,
              onDoubleClick: (event) => event.preventDefault(),
              onContextMenu,
              onPointerDown,
              onPointerMove,
              onPointerUp,
              onPointerCancel: onPointerUp,
            },
            h(
              'svg',
              {
                className: 'dsh-mascot__art',
                viewBox: '0 0 100 100',
                width: ART_SIZE,
                height: ART_SIZE,
                'aria-hidden': true,
                focusable: false,
              },
              h(
                'g',
                { className: 'dsh-mascot__lean' },
                h(
                  'g',
                  { className: 'dsh-mascot__body' },
                  h(
                    'g',
                    { className: 'dsh-mascot__spout' },
                    h('circle', { cx: 27, cy: 27, r: 2.8, fill: '#8AA5FF' }),
                    h('circle', { cx: 20, cy: 22, r: 1.9, fill: '#A9C0FF' }),
                    h('circle', { cx: 34, cy: 21, r: 2.2, fill: '#A9C0FF' }),
                  ),
                  h('path', {
                    className: 'dsh-mascot__whale',
                    d: WHALE,
                    transform: WHALE_TRANSFORM,
                    fill: palette.fill,
                    stroke: palette.stroke,
                    strokeWidth: 0.55,
                    strokeLinejoin: 'round',
                  }),
                ),
              ),
            ),
          ),
        );
      };
    }

    // --- Desktop pet settings ----------------------------------------------
    //
    // The whale can live outside the window: a separate always-on-top window
    // drawn by the Host half. These controls drive it.

    const PET_ENDPOINT = '/plugin-api/pet';

    const PET_CSS = [
      '.dsh-pet{display:flex;flex-direction:column;gap:16px;max-width:560px;',
      'color:var(--dsw-alias-label-primary);}',
      '.dsh-pet__row{display:flex;align-items:center;justify-content:space-between;gap:16px;',
      'padding-bottom:12px;border-bottom:1px solid var(--dsw-alias-border-l1);}',
      '.dsh-pet__row:last-of-type{border-bottom:0;padding-bottom:0;}',
      '.dsh-pet__text{display:flex;flex-direction:column;gap:3px;}',
      '.dsh-pet__title{font-size:13px;}',
      '.dsh-pet__hint{font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.45;}',
      '.dsh-pet__switch{flex:none;width:40px;height:22px;border-radius:999px;border:0;cursor:pointer;',
      'background:var(--dsw-alias-bg-layer-2);position:relative;transition:background .15s;}',
      '.dsh-pet__switch[data-on="true"]{background:var(--dsw-alias-brand-primary);}',
      '.dsh-pet__knob{position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;',
      'background:#fff;transition:transform .15s;}',
      '.dsh-pet__switch[data-on="true"] .dsh-pet__knob{transform:translateX(18px);}',
      '.dsh-pet__sizes{display:flex;gap:6px;}',
      '.dsh-pet__size{appearance:none;border:1px solid var(--dsw-alias-border-l1);background:transparent;',
      'color:var(--dsw-alias-label-primary);border-radius:7px;font:inherit;font-size:12px;',
      'padding:6px 9px;cursor:pointer;}',
      '.dsh-pet__size[data-active="true"]{border-color:var(--dsw-alias-brand-primary);',
      'color:var(--dsw-alias-brand-primary);}',
      '.dsh-pet__reset{appearance:none;border:1px solid var(--dsw-alias-border-l1);background:transparent;',
      'color:var(--dsw-alias-label-primary);border-radius:8px;font:inherit;font-size:12px;',
      'padding:7px 12px;cursor:pointer;}',
      '.dsh-pet__reset:hover{background:var(--dsw-alias-bg-layer-2);}',
      '.dsh-pet__note{margin:0;font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.5;}',
      '.dsh-pet__note[data-error="true"]{color:var(--dsw-alias-state-error-primary);}',
    ].join('');

    function PetPage() {
      const [state, setState] = React.useState({ status: 'loading', pet: undefined });
      const [busy, setBusy] = React.useState(false);
      const [error, setError] = React.useState(false);

      const load = React.useCallback(() => {
        fetch(PET_ENDPOINT, { headers: { accept: 'application/json' }, cache: 'no-store' })
          .then((response) => response.json())
          .then((data) => {
            if (data && data.ok) setState({ status: 'ready', pet: data.state, running: data.running });
            else {
              setState({ status: 'error', pet: undefined });
              setError(true);
            }
          })
          .catch(() => {
            setState({ status: 'error', pet: undefined });
            setError(true);
          });
      }, []);

      React.useEffect(() => {
        load();
      }, [load]);

      const save = (patch) => {
        setBusy(true);
        setError(false);
        fetch(PET_ENDPOINT, {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify(patch),
        })
          .then((response) => response.json())
          .then((data) => {
            if (data && data.ok) setState({ status: 'ready', pet: data.state, running: data.running });
            else setError(true);
          })
          .catch(() => setError(true))
          .finally(() => setBusy(false));
      };

      const pet = state.pet || { visible: false, size: 100, snap: true };
      const row = (key, title, hint, control) =>
        h(
          'div',
          { className: 'dsh-pet__row', key },
          h(
            'div',
            { className: 'dsh-pet__text' },
            h('span', { className: 'dsh-pet__title' }, title),
            h('span', { className: 'dsh-pet__hint' }, hint),
          ),
          control,
        );

      const toggle = (on, onClick) =>
        h(
          'button',
          {
            type: 'button',
            className: 'dsh-pet__switch',
            'data-on': on ? 'true' : 'false',
            'aria-pressed': on,
            disabled: busy,
            onClick,
          },
          h('span', { className: 'dsh-pet__knob' }),
        );

      return h(
        'div',
        { className: 'dsh-pet' },
        h('style', { key: 'style' }, PET_CSS),
        row(
          'visible',
          'Показывать питомца на рабочем столе',
          'Кит живёт поверх всех окон: перетаскивается мышью, ПКМ — меню «скрыть» и «сбросить».',
          toggle(pet.visible === true, () => save({ visible: pet.visible !== true })),
        ),
        row(
          'size',
          'Размер',
          'Меняется сразу и запоминается.',
          h(
            'div',
            { className: 'dsh-pet__sizes' },
            [50, 75, 100, 125, 150].map((size) =>
              h(
                'button',
                {
                  type: 'button',
                  className: 'dsh-pet__size',
                  key: size,
                  'data-active': Number(pet.size) === size ? 'true' : 'false',
                  disabled: busy,
                  onClick: () => save({ size }),
                },
                size + '%',
              ),
            ),
          ),
        ),
        row(
          'snap',
          'Прилипание к краям',
          'Отпускаешь у края экрана — кит прилипает вплотную.',
          toggle(pet.snap !== false, () => save({ snap: pet.snap === false })),
        ),
        row(
          'skin',
          'Скин',
          'Тот же окрас, что у кита в окне.',
          h(
            'div',
            { className: 'dsh-pet__sizes' },
            [
              ['white', 'белый'],
              ['blue', 'синий'],
              ['black', 'чёрный'],
            ].map(([id, label]) =>
              h(
                'button',
                {
                  type: 'button',
                  className: 'dsh-pet__size',
                  key: id,
                  'data-active': (pet.skin || 'white') === id ? 'true' : 'false',
                  disabled: busy,
                  onClick: () => save({ skin: id }),
                },
                label,
              ),
            ),
          ),
        ),
        row(
          'reset',
          'Сбросить позицию',
          'Вернуть кита в правый нижний угол.',
          h(
            'button',
            {
              type: 'button',
              className: 'dsh-pet__reset',
              disabled: busy,
              onClick: () => save({ reset: true }),
            },
            'Сбросить',
          ),
        ),
        h(
          'p',
          { className: 'dsh-pet__note', 'data-error': error ? 'true' : 'false' },
          error
            ? 'Не удалось связаться с хостом питомца.'
            : state.running
              ? 'Питомец запущен.'
              : 'Питомец сейчас не показан.',
        ),
      );
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        const i18n = { t: russianTranslate };
        const locale = ctx.get('locale');
        if (locale) {
          ctx.effect(() => {
            const disposers = [];
            for (const id of Object.keys(DICTS)) {
              try {
                disposers.push(locale.register(NAMESPACE, id, DICTS[id]));
              } catch {
                // A duplicate registration keeps the already-installed dictionary.
              }
            }
            i18n.t = russianTranslate;
            return () => {
              i18n.t = russianTranslate;
              for (const dispose of disposers) {
                try {
                  dispose();
                } catch {
                  // Disposal is idempotent by contract; a late failure is harmless.
                }
              }
            };
          });
        }

        const Mascot = createMascot(locale, i18n);
        ctx.slots.inject('shell.overlay', () =>
          ctx.slots.register({ name: 'shell.overlay', id: 'deepseek-mascot', order: 100 }, Mascot),
        );
        ctx.slots.inject('settings.section', () =>
          ctx.slots.register(
            { name: 'settings.section', id: 'pet', order: 29, label: () => 'Питомец' },
            PetPage,
          ),
        );
      },
    };
  },
});
