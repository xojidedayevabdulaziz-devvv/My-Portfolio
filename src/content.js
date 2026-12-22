// Saytdagi barcha matnlar shu faylda. Tahrirlash uchun faqat shu yerni o'zgartiring.

export const person = {
  name: { uz: 'Abdulaziz Xojidedayev', ru: 'Абдулазиз Ходжидедаев', en: 'Abdulaziz Xojidedayev' },
  first: { uz: 'Abdulaziz', ru: 'Абдулазиз', en: 'Abdulaziz' },
  full: { uz: 'Xojidedayev Abdulaziz Ali o‘g‘li', ru: 'Ходжидедаев Абдулазиз Али угли', en: 'Abdulaziz Xojidedayev, son of Ali' },
  tiktok: 'aliyvmg',
};

// Loyihalaringizni shu yerga qo'shing, "Loyihalar" bo'limi o'zi paydo bo'ladi. Namuna:
// { title: 'Loyiha nomi', url: 'https://...', text: { uz: '...', ru: '...', en: '...' } }
export const projects = [];

export const photos = {
  gi: 'photos/karate-gi.jpg',
  podium: 'photos/karate-podium.jpg',
  work: 'photos/work.jpg',
  car: 'photos/car.jpg',
  oscp: '', // sertifikat rasmi: 'photos/oscp.jpg' deb yozilsa, OSCP+ bo'limida chiqadi
};

export const languages = { uz: 'O‘zbekcha', ru: 'Русский', en: 'English' };

export const text = {
  uz: {
    role: 'Full-stack dasturchi',
    pick: 'Tilni tanlang',
    loading: 'Yuklanmoqda',
    enter: 'Kompyuterni ochish',
    leave: 'Xonaga qaytish',
    language: 'Til',
    close: 'Yopish',
    sections: 'Bo‘limlar',
    openPhoto: 'Rasmni kattalashtirish',
    nav: { home: 'Bosh sahifa', about: 'Men haqimda', work: 'Ish va ko‘nikmalar', projects: 'Loyihalar', oscp: 'OSCP+', karate: 'Karate', childhood: 'Yoshligimdagi rasmlar', now: 'Hozirgi rasmlar', contact: 'Aloqa' },
    icons: { portfolio: 'Portfolio', terminal: 'Terminal' },
    home: {
      line: 'Full-stack dasturchi, OSCP+ sohibi va karate bo‘yicha O‘zbekiston chempioni.',
      facts: [['Ish joyim', 'TechrenAcademy'], ['Tillar', 'Python, C++, C#'], ['Sertifikat', 'OSCP+, 2026'], ['Sport', 'Karate']],
    },
    about: [
      ['Oilam', 'Men oilada kenja farzandman. Mendan oldin ikkita opam bor, ota-onam bor. Oiladagi hamma yuk mening bo‘ynimda.'],
      ['Dasturlashga qanday kirib kelganman', '4-sinfda Instagramdan bitta o‘quv markazni ko‘rib qoldim va o‘sha yerga bordim. Borganimda hech narsam yo‘q edi. O‘zimning noutbukim ham yo‘q edi, noutbuki bor bolalarga havas qilardim.'],
      ['Hozir', 'Endi hamma narsam bor: kuchli ish qurolim ham, ishim ham. Men bundan mamnunman.'],
      ['Keyin nima bo‘ladi', 'Shu mening hozirgacha bo‘lgan hayotimdagi voqealarim. Keyinchalik nima bo‘ladi, bilmayman. Siz bilan tanishganimdan mamnunman.'],
    ],
    work: {
      jobTitle: 'TechrenAcademy', job: 'Hozirda shu yerda ishlayapman. Ishim yaxshi, muhimi, menga yoqadi.',
      skillsTitle: 'Nimalarni bilaman',
      skills: [['Full-stack', 'Asosiy ishim: saytning ko‘rinadigan qismi ham, server qismi ham.'], ['Python', 'Qo‘shimcha dasturlash tilim.'], ['C++', 'Qo‘shimcha dasturlash tilim.'], ['C#', 'Qo‘shimcha dasturlash tilim.'], ['Kiberxavfsizlik', 'OSCP+ sertifikati bilan tasdiqlangan.']],
    },
    oscp: { big: '24 soat', text: ['2026-yil 19-noyabrda OSCP+ uchun 24 soatlik imtihon topshirdim.', 'Alhamdulillah, OSCP+ oldim.'], note: 'OSCP+ — OffSec kompaniyasining amaliy kiberxavfsizlik sertifikati.', photo: 'OSCP sertifikatim, 2026-yil 19-noyabr' },
    karate: { text: 'Sport bilan ham shug‘ullanib turaman.', titles: ['Karate bo‘yicha O‘zbekiston chempioni', 'O‘zbekiston kubogi sohibi'] },
    childhood: { text: 'Karate musobaqalaridan qolgan rasmlar.', gi: 'Diplom va medal bilan', podium: 'Shohsupaning birinchi o‘rnida' },
    now: { text: 'Katta bo‘lganimdagi rasmlar.', work: 'Ish paytida', car: 'Kuzgi kun' },
    contact: { text: 'Menga TikTok orqali yozishingiz mumkin.', link: 'TikTokda ochish' },
    term: { hello: 'Buyruqlarni ko‘rish uchun help deb yozing.', unknown: 'bunday buyruq yo‘q. help deb yozing.', help: 'Buyruqlar', input: 'Buyruq' },
  },
  ru: {
    role: 'Full-stack разработчик',
    pick: 'Выберите язык',
    loading: 'Загрузка',
    enter: 'Открыть компьютер',
    leave: 'Вернуться в комнату',
    language: 'Язык',
    close: 'Закрыть',
    sections: 'Разделы',
    openPhoto: 'Увеличить фото',
    nav: { home: 'Главная', about: 'Обо мне', work: 'Работа и навыки', projects: 'Проекты', oscp: 'OSCP+', karate: 'Карате', childhood: 'Фото из детства', now: 'Фото сейчас', contact: 'Контакты' },
    icons: { portfolio: 'Портфолио', terminal: 'Терминал' },
    home: {
      line: 'Full-stack разработчик, обладатель OSCP+ и чемпион Узбекистана по карате.',
      facts: [['Работаю в', 'TechrenAcademy'], ['Языки', 'Python, C++, C#'], ['Сертификат', 'OSCP+, 2026'], ['Спорт', 'Карате']],
    },
    about: [
      ['Моя семья', 'Я младший ребёнок в семье. У меня есть родители и две старшие сестры. Все заботы семьи лежат на моих плечах.'],
      ['Как я пришёл в программирование', 'В 4 классе я увидел в Instagram один учебный центр и пошёл туда. Тогда у меня ничего не было, даже своего ноутбука, и я завидовал ребятам, у которых он был.'],
      ['Сейчас', 'Теперь у меня есть всё: и мощный рабочий инструмент, и работа. Я этим доволен.'],
      ['Что будет дальше', 'Это всё, что случилось в моей жизни до сегодняшнего дня. Что будет потом, я не знаю. Рад был с вами познакомиться.'],
    ],
    work: {
      jobTitle: 'TechrenAcademy', job: 'Сейчас я работаю здесь. Работа хорошая, и главное, она мне нравится.',
      skillsTitle: 'Что я умею',
      skills: [['Full-stack', 'Моя основная работа: и видимая часть сайта, и серверная.'], ['Python', 'Дополнительный язык программирования.'], ['C++', 'Дополнительный язык программирования.'], ['C#', 'Дополнительный язык программирования.'], ['Кибербезопасность', 'Подтверждена сертификатом OSCP+.']],
    },
    oscp: { big: '24 часа', text: ['19 ноября 2026 года я сдавал 24-часовой экзамен OSCP+.', 'Альхамдулиллях, я получил OSCP+.'], note: 'OSCP+ — практический сертификат по кибербезопасности от компании OffSec.', photo: 'Мой сертификат OSCP, 19 ноября 2026 года' },
    karate: { text: 'Я также занимаюсь спортом.', titles: ['Чемпион Узбекистана по карате', 'Обладатель Кубка Узбекистана'] },
    childhood: { text: 'Снимки с соревнований по карате.', gi: 'С дипломом и медалью', podium: 'На первой ступени пьедестала' },
    now: { text: 'Мои взрослые фотографии.', work: 'За работой', car: 'Осенний день' },
    contact: { text: 'Мне можно написать в TikTok.', link: 'Открыть TikTok' },
    term: { hello: 'Введите help, чтобы увидеть команды.', unknown: 'нет такой команды. Введите help.', help: 'Команды', input: 'Команда' },
  },
  en: {
    role: 'Full-stack developer',
    pick: 'Choose a language',
    loading: 'Loading',
    enter: 'Open the computer',
    leave: 'Back to the room',
    language: 'Language',
    close: 'Close',
    sections: 'Sections',
    openPhoto: 'Enlarge photo',
    nav: { home: 'Home', about: 'About me', work: 'Work and skills', projects: 'Projects', oscp: 'OSCP+', karate: 'Karate', childhood: 'Childhood photos', now: 'Photos now', contact: 'Contact' },
    icons: { portfolio: 'Portfolio', terminal: 'Terminal' },
    home: {
      line: 'Full-stack developer, OSCP+ holder and karate champion of Uzbekistan.',
      facts: [['I work at', 'TechrenAcademy'], ['Languages', 'Python, C++, C#'], ['Certificate', 'OSCP+, 2026'], ['Sport', 'Karate']],
    },
    about: [
      ['My family', 'I am the youngest child, with my parents and two older sisters. The family’s responsibilities rest on my shoulders.'],
      ['How I got into programming', 'In 4th grade I came across a learning centre on Instagram and went there. I had nothing when I arrived, not even a laptop of my own, and I envied the kids who had one.'],
      ['Now', 'Today I have everything I need: a powerful machine and a job. I am happy with that.'],
      ['What comes next', 'That is my life so far. I don’t know what happens later. It was good to meet you.'],
    ],
    work: {
      jobTitle: 'TechrenAcademy', job: 'This is where I work now. It is a good job, and most importantly, I enjoy it.',
      skillsTitle: 'What I know',
      skills: [['Full-stack', 'My main work: both the part of a site you see and the server behind it.'], ['Python', 'An additional programming language.'], ['C++', 'An additional programming language.'], ['C#', 'An additional programming language.'], ['Cybersecurity', 'Backed by the OSCP+ certificate.']],
    },
    oscp: { big: '24 hours', text: ['On 19 November 2026 I sat the 24-hour OSCP+ exam.', 'Alhamdulillah, I earned my OSCP+.'], note: 'OSCP+ is a hands-on cybersecurity certification from OffSec.', photo: 'My OSCP certificate, 19 November 2026' },
    karate: { text: 'I keep up with sport too.', titles: ['Karate champion of Uzbekistan', 'Winner of the Uzbekistan Cup'] },
    childhood: { text: 'Pictures from karate competitions.', gi: 'With a diploma and a medal', podium: 'On the first-place podium' },
    now: { text: 'Pictures of me grown up.', work: 'At work', car: 'An autumn day' },
    contact: { text: 'You can write to me on TikTok.', link: 'Open TikTok' },
    term: { hello: 'Type help to see the commands.', unknown: 'no such command. Type help.', help: 'Commands', input: 'Command' },
  },
};
