'use strict';
const mineflayer = require('mineflayer');
const readline = require('node:readline/promises');
const { stdin: input, stdout: output } = require('node:process');
const BOT_NAME = 'Maciuszek53538';
const MC_VERSION = '1.21.11';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const rl = readline.createInterface({ input, output });
async function ask(q, fallback = '') { const a = (await rl.question(q)).trim(); return a || fallback; }
function clean(v) { return String(v ?? '').replace(/§[0-9A-FK-OR]/gi, '').replace(/\s+/g, ' ').trim(); }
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
    { name: 'chodzenie', controls: ['forward'], ms: 5000 },
    { name: 'sprint', controls: ['forward', 'sprint'], ms: 5000 },
    { name: 'skoki', controls: ['forward', 'jump'], ms: 5000 },
    { name: 'sprint + skoki', controls: ['forward', 'sprint', 'jump'], ms: 5000 },
    { name: 'cofanie', controls: ['back'], ms: 3000 },
    { name: 'postoj', controls: [], ms: 3000 }
  ];
  for (const stage of stages) {
    if (!bot.entity || bot.health <= 0) break;
    bot.clearControlStates();
    for (const c of stage.controls) bot.setControlState(c, true);
    console.log('[TEST] ' + stage.name);
    await sleep(stage.ms);
  }
  bot.clearControlStates();
}
async function inspectStats(bot) {
  console.log('[PCS] Wysyłam /pcs ' + BOT_NAME);
  bot.chat('/pcs ' + BOT_NAME);
  await sleep(2500);
  const win = bot.currentWindow;
  if (!win) return 'Nie otwarto panelu /pcs. Sprawdź uprawnienie playercheatsstats.view i komendę.';
  const lines = [];
  for (const item of (win.slots || [])) { const s = itemText(item); if (s) lines.push(s); }
  const title = clean(win.title);
  return ['Panel: ' + (title || 'bez tytułu'), ...[...new Set(lines)].slice(0, 12)].join(' | ')
    || 'Panel otwarty, ale nie udało się odczytać opisów przedmiotów.';
}
async function main() {
  console.log('\n=== PlayerCHEATSstats Bot Tester ===');
  console.log('Nick: ' + BOT_NAME + ' | Minecraft: ' + MC_VERSION);
  console.log('Używaj wyłącznie na swoim serwerze testowym.\n');
  const host = await ask('Adres serwera: ');
  const port = Number(await ask('Port [25565]: ', '25565'));
  const auth = (await ask('Logowanie: offline czy microsoft [offline]: ', 'offline')).toLowerCase();
  if (!host || !Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Nieprawidłowy adres lub port.');
  if (!['offline', 'microsoft'].includes(auth)) throw new Error('Wybierz offline albo microsoft.');
  console.log('\nŁączenie z ' + host + ':' + port + ' ...');
  const bot = mineflayer.createBot({host,port,username:BOT_NAME,auth,version:MC_VERSION,hideErrors:false});
  let finished = false;
  const finish = () => { if (!finished) { finished = true; rl.close(); } };
  bot.once('login', () => console.log('[OK] Zalogowano jako ' + BOT_NAME));
  bot.once('spawn', async () => {
    console.log('[OK] Bot pojawił się w świecie.');
    try {
      console.log('Wykonuję zwykły ruch. Creative/fly jest pominięte, bo plugin wyłącza wtedy analizę ruchu.');
      await sleep(2000);
      await movementTest(bot);
      await sleep(1500);
      const report = await inspectStats(bot);
      console.log('\n=== ODCZYT PANELU ===\n' + report + '\n');
      bot.chat(('Tester ' + BOT_NAME + ': test ruchu zakonczony. ' + clean(report)).slice(0, 240));
      console.log('[OK] Wysłano krótkie podsumowanie na czat.');
    } catch (e) { console.error('[BŁĄD TESTU]', e.message); }
    finally { bot.clearControlStates(); await sleep(1000); bot.quit('Test zakończony'); finish(); }
  });
  bot.on('windowOpen', w => console.log('[GUI] Otwarto: ' + clean(w.title)));
  bot.on('message', m => { const s = clean(m.toString()); if (s) console.log('[CHAT] ' + s); });
  bot.on('kicked', r => console.log('[KICK]', clean(JSON.stringify(r))));
  bot.on('error', e => console.error('[BŁĄD]', e.message));
  bot.on('end', r => { console.log('[ROZŁĄCZONO]', r || 'Połączenie zakończone'); finish(); });
}
main().catch(e => { console.error('[BŁĄD]', e.message); rl.close(); process.exitCode = 1; });
