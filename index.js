require('./env'); // يقرأ .env
const fs = require('fs');
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');

const SITE = process.env.SITE_URL || 'https://ahmadds.qzz.io';
const SECS = Math.min(120, Math.max(8, parseInt(process.env.QUESTION_SECONDS, 10) || 20));
const EPH = MessageFlags.Ephemeral;
const NO_PING = { parse: [] };

/* بنك الأسئلة: الإجابة الصحيحة أول عنصر، والبوت يخلط الترتيب */
const BANK = {
  'عامة': [
    { q: 'كم عدد قارات العالم حسب التقسيم الشائع؟', a: ['7', '5', '6', '8'] },
    { q: 'ما هو أطول نهر في إفريقيا؟', a: ['النيل', 'الكونغو', 'النيجر', 'الزامبيزي'] },
    { q: 'كم عدد اللاعبين داخل الملعب لكل فريق في كرة القدم؟', a: ['11', '9', '10', '12'] },
    { q: 'في أي عام أقيمت أول بطولة لكأس العالم لكرة القدم؟', a: ['1930', '1934', '1950', '1926'] },
    { q: 'ما اللون الناتج من مزج الأزرق والأصفر؟', a: ['الأخضر', 'البرتقالي', 'البنفسجي', 'الوردي'] },
    { q: 'كم عدد ألوان قوس قزح؟', a: ['7', '5', '6', '8'] },
  ],
  'جغرافيا': [
    { q: 'ما عاصمة اليابان؟', a: ['طوكيو', 'كيوتو', 'أوساكا', 'سول'] },
    { q: 'ما أكبر دولة في العالم من حيث المساحة؟', a: ['روسيا', 'كندا', 'الصين', 'الولايات المتحدة'] },
    { q: 'ما عاصمة مصر؟', a: ['القاهرة', 'الإسكندرية', 'الجيزة', 'أسوان'] },
    { q: 'أي بحر يقع بين السعودية والسودان ومصر؟', a: ['البحر الأحمر', 'البحر الأسود', 'بحر العرب', 'البحر المتوسط'] },
    { q: 'ما أعلى قمة جبلية في العالم فوق مستوى سطح البحر؟', a: ['إفرست', 'كي 2', 'كليمنجارو', 'مون بلان'] },
    { q: 'ما عاصمة المغرب؟', a: ['الرباط', 'الدار البيضاء', 'مراكش', 'فاس'] },
  ],
  'علوم': [
    { q: 'ما الرمز الكيميائي للذهب؟', a: ['Au', 'Ag', 'Go', 'Fe'] },
    { q: 'ما أقرب كوكب إلى الشمس؟', a: ['عطارد', 'الزهرة', 'المريخ', 'الأرض'] },
    { q: 'كم عدد عظام جسم الإنسان البالغ تقريباً؟', a: ['206', '186', '256', '300'] },
    { q: 'أي غاز تمتصه النباتات في عملية البناء الضوئي؟', a: ['ثاني أكسيد الكربون', 'الأكسجين', 'النيتروجين', 'الهيدروجين'] },
    { q: 'ما أسرع حيوان بري؟', a: ['الفهد', 'الأسد', 'الحصان', 'النمر'] },
    { q: 'عند أي درجة مئوية يغلي الماء النقي عند مستوى سطح البحر؟', a: ['100', '90', '120', '80'] },
  ],
  'تقنية': [
    { q: 'ما لغة البرمجة الأساسية التي تعمل داخل المتصفح؟', a: ['جافاسكربت', 'بايثون', 'سي++', 'جافا'] },
    { q: 'ماذا يعني الاختصار HTML؟', a: ['HyperText Markup Language', 'High Text Machine Language', 'Hyper Tool Multi Language', 'Home Text Markup Level'] },
    { q: 'كم بت في البايت الواحد؟', a: ['8', '4', '16', '10'] },
    { q: 'ما اسم نظام التشغيل مفتوح المصدر الذي بدأه لينوس تورفالدز؟', a: ['لينكس', 'ويندوز', 'أندرويد', 'ماك'] },
    { q: 'ما الجزء المسؤول عن تنفيذ تعليمات البرامج في الحاسوب؟', a: ['المعالج (CPU)', 'الذاكرة العشوائية (RAM)', 'القرص الصلب', 'كرت الشاشة'] },
    { q: 'أي من هذه صيغ ملفات الصور؟', a: ['PNG', 'MP3', 'ZIP', 'EXE'] },
  ],
};
const CATS = Object.keys(BANK);

const shuffle = a => { a = a.slice(); for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ---------- التخزين: db[guildId][userId] = { pts, right, total } ---------- */
const FILE = 'trivia.json';
let db = {};
try { if (fs.existsSync(FILE)) db = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { console.error('تعذّرت قراءة', FILE, e.message); }
const flush = () => { try { fs.writeFileSync(FILE + '.tmp', JSON.stringify(db)); fs.renameSync(FILE + '.tmp', FILE); } catch (e) { console.error('save failed:', e.message); } };
let timer = null;
const save = () => { if (!timer) timer = setTimeout(() => { timer = null; flush(); }, 2000).unref(); };
process.on('exit', () => { if (timer) flush(); });
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(0));

const commands = [
  new SlashCommandBuilder().setName('trivia').setDescription('مسابقة أسئلة').setDMPermission(false)
    .addSubcommand(s => s.setName('play').setDescription('سؤال جديد').addStringOption(o => o.setName('category').setDescription('التصنيف').addChoices(...CATS.map(c => ({ name: c, value: c })))))
    .addSubcommand(s => s.setName('top').setDescription('لوحة الصدارة'))
    .addSubcommand(s => s.setName('me').setDescription('نقاطك وإحصائياتك')),
  new SlashCommandBuilder().setName('about').setDescription('معلومات عن البوت'),
];

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const active = new Map(); // messageId -> سؤال شغّال

const row = (opts, off, mark) => new ActionRowBuilder().addComponents(opts.map((o, k) => new ButtonBuilder().setCustomId(`tr:${k}`).setLabel(String(o.t).slice(0, 80)).setDisabled(!!off)
  .setStyle(mark === undefined ? ButtonStyle.Secondary : k === mark ? ButtonStyle.Success : ButtonStyle.Secondary)));

async function finish(id, msg) {
  const q = active.get(id); if (!q) return;
  active.delete(id);
  const e = new EmbedBuilder().setColor(0x57f287).setTitle(`❓ ${q.cat}`).setDescription(q.q)
    .addFields({ name: 'الإجابة الصحيحة', value: `✅ **${q.opts[q.correct].t}**` }, { name: 'النتيجة', value: `أجاب صح **${q.rights}** من **${q.answered.size}**` });
  await msg.edit({ embeds: [e], components: [row(q.opts, true, q.correct)] }).catch(() => {});
}

async function onCommand(i) {
  if (i.commandName === 'about') return i.reply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('❓ Trivia Bot v1.0.0').setDescription(`بوت مفتوح المصدر من **LNMX**.\nالمزيد من بوتات ديسكورد والأكواد الجاهزة: ${SITE}`)] });
  if (!i.guild) return;
  const sub = i.options.getSubcommand();
  if (sub === 'play') {
    if ([...active.values()].some(q => q.channel === i.channelId)) return i.reply({ content: '⏳ فيه سؤال شغّال بهذا الروم، انتظر ينتهي.', flags: EPH });
    const cat = i.options.getString('category') || pick(CATS), item = pick(BANK[cat]);
    const opts = shuffle(item.a.map((t, k) => ({ t, ok: k === 0 }))), correct = opts.findIndex(o => o.ok);
    const e = new EmbedBuilder().setColor(0x5865f2).setTitle(`❓ ${cat}`).setDescription(item.q).setFooter({ text: `عندكم ${SECS} ثانية • 10 نقاط للإجابة الصحيحة و +5 للأول` });
    await i.reply({ embeds: [e], components: [row(opts)] });
    const msg = await i.fetchReply();
    active.set(msg.id, { q: item.q, cat, opts, correct, answered: new Set(), rights: 0, channel: i.channelId });
    setTimeout(() => finish(msg.id, msg), SECS * 1000).unref?.();
    return;
  }
  const g = db[i.guildId] || {};
  if (sub === 'top') {
    const top = Object.entries(g).sort((a, b) => b[1].pts - a[1].pts).slice(0, 10);
    if (!top.length) return i.reply({ content: 'ما فيه نقاط بعد. ابدأ بـ `/trivia play`', flags: EPH });
    const medals = ['🥇', '🥈', '🥉'];
    return i.reply({ embeds: [new EmbedBuilder().setColor(0xf1c40f).setTitle('🏆 لوحة الصدارة').setDescription(top.map(([id, s], k) => `${medals[k] || `**${k + 1}.**`} <@${id}> — **${s.pts}** نقطة (${s.right}/${s.total})`).join('\n'))], allowedMentions: NO_PING });
  }
  if (sub === 'me') {
    const s = g[i.user.id];
    return i.reply({ content: s ? `📊 نقاطك: **${s.pts}** • صح ${s.right} من ${s.total} (${Math.round(s.right / s.total * 100)}%)` : 'ما جاوبت على أي سؤال بعد. جرّب `/trivia play`', flags: EPH });
  }
}

async function onButton(i) {
  if (!i.customId.startsWith('tr:')) return;
  const q = active.get(i.message.id);
  if (!q) return i.reply({ content: '⌛ انتهى هذا السؤال.', flags: EPH });
  if (q.answered.has(i.user.id)) return i.reply({ content: 'جاوبت على هذا السؤال من قبل 😉', flags: EPH });
  q.answered.add(i.user.id);
  const s = ((db[i.guildId] ||= {})[i.user.id] ||= { pts: 0, right: 0, total: 0 });
  s.total++;
  if (Number(i.customId.slice(3)) === q.correct) {
    const bonus = q.rights === 0 ? 5 : 0; q.rights++; s.right++; s.pts += 10 + bonus; save();
    return i.reply({ content: `✅ إجابة صحيحة! +${10 + bonus} نقطة${bonus ? ' (أول واحد!)' : ''}`, flags: EPH });
  }
  save();
  return i.reply({ content: '❌ إجابة خاطئة، حظ أوفر بالسؤال الجاي.', flags: EPH });
}

client.on('interactionCreate', i => {
  const run = i.isChatInputCommand() ? onCommand(i) : i.isButton() ? onButton(i) : null;
  if (run) run.catch(e => { console.error(e); if (!i.replied && !i.deferred) i.reply({ content: 'صار خطأ، جرّب مرة ثانية.', flags: EPH }).catch(() => {}); });
});
client.once('ready', async () => {
  await new REST().setToken(process.env.DISCORD_TOKEN).put(Routes.applicationCommands(client.user.id), { body: commands.map(c => c.toJSON()) });
  console.log(`Ready: ${client.user.tag} — more bots & code: ${SITE}`);
});

module.exports = { BANK, shuffle, onCommand, onButton, client, active, _db: () => db };
if (require.main === module) {
  if (!process.env.DISCORD_TOKEN) throw new Error('ضع DISCORD_TOKEN في ملف .env');
  client.login(process.env.DISCORD_TOKEN);
}
