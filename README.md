# Trivia Bot

> /trivia play posts a question with four button answers (general, geography, science, tech). Each member answers once with a private reply, and the correct answer is revealed when time is up. 10 points per correct answer, +5 for the first, and a server leaderboard with /trivia top. The question bank is easy to extend.

[🌐 Live page / صفحة المشروع](https://ahmadds.qzz.io/w/trivia-bot) · [⬇️ Download / تحميل](https://ahmadds.qzz.io/files/trivia_bot.zip)

**Version:** 1.0.0  
**Language:** JavaScript  
`Discord` `Bot` `JavaScript` `Node.js` `discord.js` `Slash Commands` `Dark Studio` `Trivia` `Games` `Buttons` `Leaderboard`

## 🚀 Setup
1. Download the project and extract it, then install Node.js (18 or newer) on your PC, or make sure it's on your hosting
2. Create a bot in the Discord Developer Portal and copy its token
3. Invite it to your server with the `bot` and `applications.commands` scopes
4. Set the token in `DISCORD_TOKEN` (no special intents needed)
5. Open a terminal in the project folder, then install the packages with the {{Install packages command}}
6. Start it with the {{Run command}}
7. Start a round with `/trivia play` (optional: category)
8. See the leaderboard with `/trivia top` and your stats with `/trivia me`
9. To add questions edit `BANK` at the top of `index.js` (the correct answer goes first)

```bash
# Install packages command
npm install
# Run command
node index.js
```

## 🚀 طريقة التشغيل
1. نزّل المشروع وفك الضغط عنه، وثبّت Node.js (الإصدار 18 أو أحدث) على جهازك أو تأكد إنه مثبت على الاستضافة
2. أنشئ بوتًا من Discord Developer Portal وانسخ التوكن
3. ادعُ البوت للسيرفر بصلاحيتي `bot` و`applications.commands`
4. أضف التوكن إلى `DISCORD_TOKEN` (ما يحتاج Intents خاصة)
5. افتح الـ cmd داخل مجلد المشروع، ثم نزّل الحزم عن طريق {{أمر تثبيت الحزم}}
6. شغّل المشروع عن طريق {{أمر التشغيل}}
7. ابدأ مسابقة بالأمر `/trivia play` (اختياري: التصنيف)
8. شوف الصدارة بالأمر `/trivia top` ونقاطك بالأمر `/trivia me`
9. لزيادة الأسئلة عدّل `BANK` بأول `index.js` (الإجابة الصحيحة أول عنصر)

## 📝 بالعربي

**بوت المسابقات والأسئلة**

الأمر /trivia play ينزّل سؤال بأربع إجابات على أزرار (عامة، جغرافيا، علوم، تقنية)، كل عضو يجاوب مرة وحدة ويظهر له الرد بشكل خاص، وبعد انتهاء الوقت يكشف الإجابة الصحيحة. 10 نقاط للصح و +5 للأول، ولوحة صدارة للسيرفر بالأمر /trivia top. بنك الأسئلة سهل التعديل والزيادة.

---
Made with ❤️ — more projects at https://ahmadds.qzz.io

📦 [All versions / كل الإصدارات](https://github.com/lnmx7/trivia-bot/releases)
