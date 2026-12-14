/* ---------- words for the Telegram version (added on top of i18n.js) ---------- */
Object.assign(TX.uz, {
  hats: ['Yo‘q', 'Qorbobo qalpog‘i', 'Do‘ppi', 'Chelak', 'Quloqchin', 'Toj', 'Telpak-quloqchin', 'Chovli telpak', 'Popukli shapka', 'Muz toj', 'Zar do‘ppi', 'Bayram konusi'],
  scarves: ['Jamoa sharfi', 'Atlas', 'Konfet', 'Qutb shafag‘i', 'Oltin', 'Adras'],
  skins: ['Oddiy qor', 'Chopon', 'Muz', 'Zanjabil pechenye', 'Oltin qor odam'],
  trails: ['Qor izi', 'Uchqunlar', 'Konfetti', 'Anor donalari', 'Shafaq'],
  g: Object.assign({}, TX.uz.g, { qozon: ['Plov qozon', 'Bug‘ devori 6 soniya qor to‘plarini eritadi'], rocket: ['Mushak', 'Yangi yil kechasi: keyingi otish mushak bo‘lib uchadi'] }),
  combo: n => 'KOMBO ×' + n, melted: 'Eridi!', replay: 'Takroriy', replayTap: 'O‘tkazish uchun bosing',
  onLead: 'Xona oching va do‘stingizga Telegram’da yuboring. U havolani bossa, shu xonaga tushadi.',
  onNeed: 'Onlayn duel uchun ikkalangiz ham o‘yinni Telegram ichida ochishingiz kerak.',
  onOff: 'Server bilan aloqa yo‘q. Birozdan keyin qayta urinib ko‘ring yoki botga qarshi o‘ynang.',
  onAuth: 'Onlayn duel faqat Telegram ichida ishlaydi. O‘yinni bot orqali oching.',
  onWake: 'Server uyg‘onmoqda. Bepul serverda bu bir daqiqacha vaqt oladi…', onRetry: 'Qayta ulanish',
  onInvite: 'Do‘stni chaqirish', onWatch: 'Bu xonada ikki o‘yinchi bor. O‘zingiz xona ochasizmi?', onElse: 'Siz bu xonani boshqa qurilmada ochdingiz.',
  onCodeJoin: 'Kod bilan kirish', leaveQ: 'Jangdan chiqasizmi? Raqib g‘alaba qozonadi.',
  sharedOff: 'Guruh chatida /top yozing: o‘sha chatning yillik reytingi chiqadi.', sharedNote: '',
  wardrobe: 'Garderob', tHat: 'Shapka', tScarf: 'Sharf', tSkin: 'Kiyim', tTrail: 'Iz', wear: 'Kiyish', worn: 'Kiyilgan', buy: n => n + ' ❄ ga olish',
  noFlakes: n => 'Yana ' + n + ' ❄ kerak. Janglarda yig‘ing!', bought: 'Sizniki bo‘ldi!', achLock: a => 'Yutuq bilan ochiladi: ' + a,
  flakes: 'qor parchasi', flakesN: n => n + ' ❄', earned: n => '+' + n + ' ❄',
  mDaily: 'Kunlik qor sinovi', mDailyD: 'Har kuni yangi qoida va topshiriq', dailyGo: 'Sinovni boshlash', dailyDone: 'Bugungi sinov bajarildi!', dailyFail: 'Topshiriq bajarilmadi. Yana urinib ko‘ring!',
  dailyStreak: n => 'Ketma-ket ' + n + ' kun', dailyReward: '+100 ❄ birinchi bajarishda', rule: 'Qoida', goal: 'Topshiriq', dailyAgain: 'Bugun bajarildi. Mashq uchun yana o‘ynash mumkin.',
  ach: 'Yutuqlar', achNew: 'Yangi yutuq!',
  A: {
    first: ['Birinchi g‘alaba', 'Birinchi jangni yuting'], head25: ['Bosh ovchisi', 'Jami 25 marta boshga tegizing'], combo5: ['Bo‘ron qo‘llar', '5 talik kombo qiling'],
    flawless: ['Toza raund', 'Bitta ham tegmasdan raund yuting'], daily3: ['Sodiq qor odam', 'Kunlik sinovni 3 kun ketma-ket bajaring'], chef: ['Oshpaz', 'Plov qozonni 5 marta oling'],
    rocket: ['Mushakboz', 'Mushak bilan tegizing'], midnight: ['Yarim tun to‘pi', 'Yangi yil kirib kelganda o‘ynang'], friend: ['Do‘stlar jangi', 'Onlayn duelda yuting'], champ: ['Chempion', '25 marta yuting']
  },
  settings: 'Sozlamalar', homeScreen: 'Bosh ekranga qo‘shish', sound: 'Ovoz', music: 'Musiqa', lang: 'Til', on: 'yoqilgan', off: 'o‘chirilgan',
  nyLeft: 'Yangi yilgacha', days: n => n + ' kun', nyNow: 'Yangi yil muborak!', nyTonight: 'Bugun kechasi',
  shareStory: 'Hikoyaga joylash', storyText: 'Snow Duel’da qor jangi! Kim kuchli?', storyBusy: 'Tayyorlanmoqda…', storyErr: 'Hikoya ochilmadi. Rasmni bosib turib saqlang.',
  sendChat: 'Chatga yuborish', chalSend: 'Do‘stga chaqiruv yuborish',
  emote: 'Emotsiya', you: 'Siz', stLobby: 'kutyapti', stReady: 'tayyor',
  onInv: c => 'Snow Duel’da men bilan qor jangi qil! Xona kodi: ' + c,
  tgOnly: 'Telegram ichida ochilsa, bu yerda Telegram ismingiz chiqadi.'
});
Object.assign(TX.en, {
  hats: ['None', 'Santa hat', 'Doppi', 'Bucket', 'Earmuffs', 'Crown', 'Ushanka', 'Telpak', 'Pom-pom beanie', 'Ice crown', 'Gold doppi', 'Party cone'],
  scarves: ['Team scarf', 'Atlas silk', 'Candy cane', 'Aurora', 'Gold', 'Adras'],
  skins: ['Plain snow', 'Chapan robe', 'Ice', 'Gingerbread', 'Golden snowman'],
  trails: ['Snow trail', 'Sparkles', 'Confetti', 'Pomegranate seeds', 'Aurora'],
  g: Object.assign({}, TX.en.g, { qozon: ['Plov pot', 'Its steam melts snowballs for 6 seconds'], rocket: ['Firework', 'New Year’s night only: your next throw flies as a firework'] }),
  combo: n => 'COMBO ×' + n, melted: 'Melted!', replay: 'Replay', replayTap: 'Tap to skip',
  onLead: 'Open a room and send it to a friend in Telegram. When they tap the link, they land right in your room.',
  onNeed: 'For an online duel you both need to open the game inside Telegram.',
  onOff: 'Can’t reach the game server. Try again in a moment, or play the bot.',
  onAuth: 'Online duels work inside Telegram only. Open the game from the bot.',
  onWake: 'The server is waking up. On a free server this takes about a minute…', onRetry: 'Try again',
  onInvite: 'Invite a friend', onWatch: 'This room already has two players. Open your own room?', onElse: 'You opened this room on another device.',
  onCodeJoin: 'Join with a code', leaveQ: 'Leave the fight? Your rival will win.',
  sharedOff: 'In a group chat, send /top to see that chat’s leaderboard for the year.', sharedNote: '',
  wardrobe: 'Wardrobe', tHat: 'Hats', tScarf: 'Scarves', tSkin: 'Coats', tTrail: 'Trails', wear: 'Wear', worn: 'Wearing', buy: n => 'Get for ' + n + ' ❄',
  noFlakes: n => 'You need ' + n + ' more ❄. Earn them in fights!', bought: 'It’s yours!', achLock: a => 'Unlocks with: ' + a,
  flakes: 'snowflakes', flakesN: n => n + ' ❄', earned: n => '+' + n + ' ❄',
  mDaily: 'Daily snow challenge', mDailyD: 'A new rule and goal every day', dailyGo: 'Start the challenge', dailyDone: 'Today’s challenge done!', dailyFail: 'Goal not reached. Try again!',
  dailyStreak: n => n + ' days in a row', dailyReward: '+100 ❄ the first time', rule: 'Rule', goal: 'Goal', dailyAgain: 'Done for today. You can still play it for practice.',
  ach: 'Achievements', achNew: 'New achievement!',
  A: {
    first: ['First win', 'Win your first fight'], head25: ['Head hunter', 'Land 25 head hits in total'], combo5: ['Blizzard hands', 'Land a 5-hit combo'],
    flawless: ['Clean round', 'Win a round without being hit'], daily3: ['Loyal snowman', 'Finish the daily challenge 3 days in a row'], chef: ['Plov chef', 'Grab the plov pot 5 times'],
    rocket: ['Fireworks fan', 'Hit with a firework'], midnight: ['Midnight snowball', 'Be playing when the New Year arrives'], friend: ['Friendly fire', 'Win an online duel'], champ: ['Champion', 'Win 25 times']
  },
  settings: 'Settings', homeScreen: 'Add to home screen', sound: 'Sound', music: 'Music', lang: 'Language', on: 'on', off: 'off',
  nyLeft: 'New Year in', days: n => n + (n === 1 ? ' day' : ' days'), nyNow: 'Happy New Year!', nyTonight: 'Tonight',
  shareStory: 'Post to story', storyText: 'Snowball fight in Snow Duel! Who’s stronger?', storyBusy: 'Getting it ready…', storyErr: 'The story didn’t open. Press and hold the picture to save it.',
  sendChat: 'Send to a chat', chalSend: 'Send the challenge to a friend',
  emote: 'Emote', you: 'You', stLobby: 'waiting', stReady: 'ready',
  onInv: c => 'Snowball fight me in Snow Duel! Room code: ' + c,
  tgOnly: 'Inside Telegram your Telegram first name shows here.'
});
Object.assign(TX.ru, {
  hats: ['Нет', 'Колпак', 'Тюбетейка', 'Ведро', 'Наушники', 'Корона', 'Ушанка', 'Тельпек', 'Шапка с помпоном', 'Ледяная корона', 'Золотая тюбетейка', 'Праздничный колпак'],
  scarves: ['Шарф команды', 'Атлас', 'Леденец', 'Северное сияние', 'Золото', 'Адрас'],
  skins: ['Просто снег', 'Чапан', 'Лёд', 'Пряник', 'Золотой снеговик'],
  trails: ['Снежный след', 'Искры', 'Конфетти', 'Зёрна граната', 'Сияние'],
  g: Object.assign({}, TX.ru.g, { qozon: ['Казан плова', 'Пар 6 секунд растапливает снежки'], rocket: ['Фейерверк', 'Только в новогоднюю ночь: следующий бросок летит салютом'] }),
  combo: n => 'КОМБО ×' + n, melted: 'Растаял!', replay: 'Повтор', replayTap: 'Нажми, чтобы пропустить',
  onLead: 'Открой комнату и отправь её другу в Telegram. По ссылке он сразу попадёт к тебе.',
  onNeed: 'Для онлайн-дуэли вы оба открываете игру внутри Telegram.',
  onOff: 'Нет связи с сервером игры. Попробуй чуть позже или сыграй с ботом.',
  onAuth: 'Онлайн-дуэли работают только внутри Telegram. Открой игру через бота.',
  onWake: 'Сервер просыпается. На бесплатном сервере это около минуты…', onRetry: 'Ещё раз',
  onInvite: 'Позвать друга', onWatch: 'В этой комнате уже двое. Открыть свою?', onElse: 'Ты открыл(а) эту комнату на другом устройстве.',
  onCodeJoin: 'Войти по коду', leaveQ: 'Выйти из боя? Победа достанется сопернику.',
  sharedOff: 'В групповом чате отправь /top, чтобы увидеть рейтинг этого чата за год.', sharedNote: '',
  wardrobe: 'Гардероб', tHat: 'Шапки', tScarf: 'Шарфы', tSkin: 'Одежда', tTrail: 'Следы', wear: 'Надеть', worn: 'Надето', buy: n => 'Взять за ' + n + ' ❄',
  noFlakes: n => 'Нужно ещё ' + n + ' ❄. Собирай их в боях!', bought: 'Теперь это твоё!', achLock: a => 'Откроется за достижение: ' + a,
  flakes: 'снежинки', flakesN: n => n + ' ❄', earned: n => '+' + n + ' ❄',
  mDaily: 'Снежный вызов дня', mDailyD: 'Каждый день новое правило и цель', dailyGo: 'Начать вызов', dailyDone: 'Вызов дня выполнен!', dailyFail: 'Цель не выполнена. Попробуй ещё!',
  dailyStreak: n => n + ' дн. подряд', dailyReward: '+100 ❄ за первое выполнение', rule: 'Правило', goal: 'Цель', dailyAgain: 'Сегодня уже выполнено. Можно сыграть для тренировки.',
  ach: 'Достижения', achNew: 'Новое достижение!',
  A: {
    first: ['Первая победа', 'Выиграй первый бой'], head25: ['Охотник за головами', '25 попаданий в голову всего'], combo5: ['Руки-буран', 'Сделай комбо из 5 попаданий'],
    flawless: ['Чистый раунд', 'Выиграй раунд без единого попадания'], daily3: ['Верный снеговик', 'Выполни вызов дня 3 дня подряд'], chef: ['Повар плова', 'Возьми казан плова 5 раз'],
    rocket: ['Мастер салюта', 'Попади фейерверком'], midnight: ['Полночный снежок', 'Играй в момент наступления Нового года'], friend: ['Дружеский бой', 'Выиграй онлайн-дуэль'], champ: ['Чемпион', 'Победи 25 раз']
  },
  settings: 'Настройки', homeScreen: 'На главный экран', sound: 'Звук', music: 'Музыка', lang: 'Язык', on: 'вкл', off: 'выкл',
  nyLeft: 'До Нового года', days: n => n + ' дн.', nyNow: 'С Новым годом!', nyTonight: 'Сегодня ночью',
  shareStory: 'В сторис', storyText: 'Снежный бой в Snow Duel! Кто сильнее?', storyBusy: 'Готовим…', storyErr: 'Сторис не открылась. Нажми и держи картинку, чтобы сохранить.',
  sendChat: 'Отправить в чат', chalSend: 'Отправить вызов другу',
  emote: 'Эмоция', you: 'Ты', stLobby: 'ждёт', stReady: 'готов(а)',
  onInv: c => 'Давай в снежки в Snow Duel! Код комнаты: ' + c,
  tgOnly: 'Внутри Telegram здесь будет твоё имя из Telegram.'
});

/* "You wins!" reads wrong: use a proper line when the winner is just "You" */
for (const l of ['uz', 'en', 'ru']) {
  const T = TX[l], w = T.winner, r = T.roundWin, me = T.you;
  const mine = { uz: ['Siz yutdingiz!', 'Raundni siz oldingiz!'], en: ['You win!', 'You take the round!'], ru: ['Победа за тобой!', 'Раунд за тобой!'] }[l];
  T.winner = n => n === me ? mine[0] : w(n);
  if (typeof r === 'function') T.roundWin = n => n === me ? mine[1] : r(n);
}
