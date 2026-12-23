'use strict';
const mineflayer = require('mineflayer');
const readline = require('node:readline/promises');
const { stdin: input, stdout: output } = require('node:process');

const BOT_NAME = 'Maciuszek53538';
const MC_VERSION = '1.21.11';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const rl = readline.createInterface({ input, output });

async function ask(q, fallback = '') {
  const a = (await rl.question(q)).trim();
  return a || fallback;
}
function clean(v) {
  return String(v ?? '').replace(/§[0-9A-FK-OR]/gi, '').replace(/\s+/g, ' ').trim();
}
function itemText(item) {
  if (!item) return '';
  const parts = [clean(item.displayName), clean(item.customName)];
  try {
    const lore = item.nbt?.value?.display?.value?.Lore?.value?.value;
    if (Array.isArray(lore)) parts.push(...lore.map(clean));
  } catch {}
  return [...new Set(parts.filter(Boolean))].join(' — ');
}

async function movementTest(bot) {
  const stages = [
    { name: 'chodzenie', controls: ['forward'], ms: 4000 },
    { name: 'sprint', controls: ['forward', 'sprint'], ms: 4000 },
    { name: 'skoki', controls: ['forward', 'jump'], ms: 4000 },
    { name: 'sprint + skoki', controls: ['forward', 'sprint', 'jump'], ms: 4000 },
    { name: 'cofanie', controls: ['back'], ms: 2500 },
    { name: 'postoj', controls: [], ms: 2500 }
  ];
  for (const stage of stages) {
    if (!bot.entity || bot.health <= 0) break;
    bot.clearControlStates();
    for (const c of stage.controls) bot.setControlState(c, true);
    console.log('[RUCH] ' + stage.name);
    await sleep(stage.ms);
  }
  bot.clearControlStates();
}

async function aimTest(bot) {
  console.log('[AIM] Test kontrolowanych obrotów kamery.');
  const startYaw = bot.entity.yaw;
  const pitch = bot.entity.pitch;
  for (let i = 1; i <= 8; i++) {
    if (!bot.entity) break;
    const yaw = startYaw + (Math.PI * 2 * i / 8);
    await bot.look(yaw, Math.max(-0.45, Math.min(0.45, pitch)), true);
    await sleep(350);
  }
  await bot.look(startYaw, pitch, true);
}

async function combatTest(bot) {
  console.log('[COMBAT] Szukam pobliskiego moba. Bot nie atakuje graczy ani odległych celów.');
  const candidates = Object.values(bot.entities).filter(e =>
    e && e !== bot.entity && e.type === 'mob' && e.position &&
    bot.entity.position.distanceTo(e.position) <= 3.5
  );
  candidates.sort((a, b) =>
    bot.entity.position.distanceTo(a.position) - bot.entity.position.distanceTo(b.position)
  );
  const target = candidates[0];
  if (!target) {
    console.log('[COMBAT] Brak moba w zasięgu 3.5 bloku — pomijam atak.');
    return 'brak moba w zasięgu';
  }
  console.log('[COMBAT] Cel testowy: ' + (target.name || target.displayName || 'mob'));
  for (let i = 0; i < 3 && target.isValid !== false; i++) {
    if (!bot.entity || bot.entity.position.distanceTo(target.position) > 3.5) break;
    await bot.lookAt(target.position.offset(0, 0.5, 0), true);
    bot.attack(target);
    await sleep(1100);
  }
  return 'wykonano do 3 zwykłych ataków na pobliskiego moba';
}

async function interactionTest(bot) {
  console.log('[INTERACTION] Test machnięcia ręką bez używania/zużywania przedmiotów.');
  for (let i = 0; i < 3; i++) {
    bot.swingArm('right');
    await sleep(700);
  }
}

async function inspectStats(bot) {
  console.log('[PCS] Wysyłam /pcs ' + BOT_NAME);
  bot.chat('/pcs ' + BOT_NAME);
  await sleep(3000);
  const win = bot.currentWindow;
  if (!win) return 'Nie otwarto panelu /pcs. Sprawdź uprawnienie playercheatsstats.view i komendę.';
  const lines = [];
  for (const item of (win.slots || [])) {
    const s = itemText(item);
    if (s) lines.push(s);
  }
  const title = clean(win.title);
  return ['Panel: ' + (title || 'bez tytułu'), ...[...new Set(lines)].slice(0, 12)].join(' | ')
    || 'Panel otwarty, ale nie udało się odczytać opisów przedmiotów.';
}

async function main() {
  console.log('\n=== PlayerCHEATSstats Bot Tester ===');
  console.log('Nick: ' + BOT_NAME + ' | Minecraft: ' + MC_VERSION);
  console.log('Uruchamiaj wyłącznie na serwerze, na którym masz zgodę. Test nie używa cheatów ani exploitów.\\n');
  const host = await ask('Adres serwera: ');
  const port = Number(await ask('Port [25565]: ', '25565'));
  const auth = (await ask('Logowanie: offline czy microsoft [offline]: ', 'offline')).toLowerCase();
  if (!host || !Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Nieprawidłowy adres lub port.');
  if (!['offline', 'microsoft'].includes(auth)) throw new Error('Wybierz offline albo microsoft.');

  console.log('\nŁączenie z ' + host + ':' + port + ' ...');
  const bot = mineflayer.createBot({
    host, port, username: BOT_NAME, auth, version: MC_VERSION, hideErrors: false
  });
  let finished = false;
  const finish = () => {
    if (!finished) {
      finished = true;
      rl.close();
    }
  };

  bot.once('login', () => console.log('[OK] Zalogowano jako ' + BOT_NAME));
  bot.once('spawn', async () => {
    console.log('[OK] Bot pojawił się w świecie.');
    try {
      await sleep(2000);
      await movementTest(bot);
      await aimTest(bot);
      const combatResult = await combatTest(bot);
      await interactionTest(bot);
      await sleep(1000);
      const report = await inspectStats(bot);
      console.log('\n=== WYNIKI TESTÓW ===');
      console.log('Ruch: wykonano');
      console.log('Aim/kamera: wykonano kontrolowane obroty');
      console.log('Combat: ' + combatResult);
      console.log('Interakcje: wykonano machnięcia ręką');
      console.log('GUI: ' + report + '\n');
      const chatReport = ('Tester ' + BOT_NAME + ': ruch, aim, combat (' + combatResult + '), interakcje. ' + clean(report)).slice(0, 240);
      bot.chat(chatReport);
      console.log('[OK] Wysłano krótkie podsumowanie na czat.');
    } catch (e) {
      console.error('[BŁĄD TESTU]', e.message);
    } finally {
      bot.clearControlStates();
      await sleep(1000);
      bot.quit('Test zakończony');
      finish();
    }
  });

  bot.on('windowOpen', w => console.log('[GUI] Otwarto: ' + clean(w.title)));
  bot.on('message', m => {
    const s = clean(m.toString());
    if (s) console.log('[CHAT] ' + s);
  });
  bot.on('kicked', r => console.log('[KICK]', clean(JSON.stringify(r))));
  bot.on('error', e => console.error('[BŁĄD]', e.message));
  bot.on('end', r => {
    console.log('[ROZŁĄCZONO]', r || 'Połączenie zakończone');
    finish();
  });
}

main().catch(e => {
  console.error('[BŁĄD]', e.message);
  rl.close();
  process.exitCode = 1;
});
