// 24 урока программы A1→A2. Порядок массива = порядок прохождения.
export const LESSONS = [
  { id: "1.1", week: 1, theme: "Я и моя жизнь", title: "Present Simple: утверждения и отрицания", grammar: "I work / he works / I don't work", vocab: "wake up, get up, have breakfast, commute, finish work", scene: "«Мой обычный день» в 6 предложениях" },
  { id: "1.2", week: 1, theme: "Я и моя жизнь", title: "Вопросы Do/Does и короткие ответы", grammar: "Do you...? Does she...? Yes, I do / No, he doesn't", vocab: "How's it going? Not bad. What about you? Nice to meet you", scene: "Знакомство с соседом" },
  { id: "1.3", week: 1, theme: "Я и моя жизнь", title: "Present Continuous vs Simple", grammar: "now vs usually: I'm working / I work", vocab: "developer, project, meeting, deadline, remote, client", scene: "«Чем я занимаюсь сейчас vs обычно»" },
  { id: "1.4", week: 1, theme: "Я и моя жизнь", title: "Повтор блока + мини-тест", grammar: "всё из блока 1", vocab: "повтор всех слов блока", scene: "«60 секунд о себе» вслух" },
  { id: "2.1", week: 2, theme: "Город и быт", title: "There is / there are + предлоги места", grammar: "there is/are, next to, across from, between, on the corner", vocab: "bakery, pharmacy, intersection, block", scene: "Описать свой район" },
  { id: "2.2", week: 2, theme: "Город и быт", title: "Счётные/несчётные, some/any", grammar: "some/any, how much / how many", vocab: "bread, milk, cash, receipt, aisle", scene: "Поход в магазин" },
  { id: "2.3", week: 2, theme: "Город и быт", title: "Кафе и направления", grammar: "Can I get..., вежливые вопросы", vocab: "for here or to go, medium, no sugar, streetcar, fare, transfer, stop", scene: "Заказать кофе, потом спросить дорогу" },
  { id: "2.4", week: 2, theme: "Город и быт", title: "Повтор блока + мини-тест", grammar: "всё из блока 2", vocab: "повтор всех слов блока", scene: "Двойная ролевая сценка: кафе → улица" },
  { id: "3.1", week: 3, theme: "Прошлое", title: "Past Simple: правильные глаголы + was/were", grammar: "worked, lived; was/were", vocab: "yesterday, last week, ago, then", scene: "«Мой вчерашний день»" },
  { id: "3.2", week: 3, theme: "Прошлое", title: "Неправильные глаголы, часть 1 + Did you...?", grammar: "go-went, have-had, get-got, come-came, see-saw; Did you...?", vocab: "глаголы быта в прошедшем", scene: "Расспросить собеседника про выходные" },
  { id: "3.3", week: 3, theme: "Прошлое", title: "Неправильные глаголы, часть 2 + связки", grammar: "find-found, take-took, buy-bought, make-made; then / after that", vocab: "moved, arrived, packed, rented, settled", scene: "Начало истории переезда" },
  { id: "3.4", week: 3, theme: "Прошлое", title: "Повтор блока + мини-тест", grammar: "всё из блока 3", vocab: "повтор всех слов блока", scene: "История переезда целиком, 8–10 предложений" },
  { id: "4.1", week: 4, theme: "Бюрократия и сервисы", title: "Can/could + вежливые просьбы", grammar: "Could you repeat that? Can you speak slower, please?", vocab: "calling about, hold on, speaking, hang up", scene: "Короткий звонок с уточнением" },
  { id: "4.2", week: 4, theme: "Бюрократия и сервисы", title: "Have to / need to", grammar: "have to / need to / don't have to", vocab: "fill out, sign, application, ID, proof of address", scene: "«Какие документы мне нужны»" },
  { id: "4.3", week: 4, theme: "Бюрократия и сервисы", title: "Запись на приём по телефону", grammar: "полный телефонный сценарий", vocab: "appointment, book, reschedule, available, confirm", scene: "Звонок от приветствия до прощания" },
  { id: "4.4", week: 4, theme: "Бюрократия и сервисы", title: "Повтор блока + мини-тест", grammar: "всё из блока 4", vocab: "повтор всех слов блока", scene: "Ролевой звонок без подсказок" },
  { id: "5.1", week: 5, theme: "Планы и будущее", title: "Be going to", grammar: "I'm going to + verb", vocab: "plan, schedule, day off, errands", scene: "Мои планы на неделю" },
  { id: "5.2", week: 5, theme: "Планы и будущее", title: "Will vs going to", grammar: "решения, обещания, прогнозы", vocab: "forecast, chilly, humid, it looks like rain", scene: "Поговорить о погоде и планах" },
  { id: "5.3", week: 5, theme: "Планы и будущее", title: "Приглашения и ответы", grammar: "Let's..., Do you want to..., How about..., Sounds good / Sorry, I can't", vocab: "досуг и встречи", scene: "Пригласить и договориться о времени" },
  { id: "5.4", week: 5, theme: "Планы и будущее", title: "Повтор блока + мини-тест", grammar: "всё из блока 5", vocab: "повтор всех слов блока", scene: "Диалог «договориться о встрече» целиком" },
  { id: "6.1", week: 6, theme: "Мнения и сравнение", title: "Сравнения", grammar: "bigger, more expensive, the best, as ... as", vocab: "cheap, crowded, convenient, quiet", scene: "Сравнить два района или кафе" },
  { id: "6.2", week: 6, theme: "Мнения и сравнение", title: "Мнение и связки", grammar: "I think... because, I agree, I'm not sure, but / so", vocab: "связки и оценки", scene: "Мини-дискуссия «что лучше»" },
  { id: "6.3", week: 6, theme: "Мнения и сравнение", title: "Проблемы и помощь", grammar: "it doesn't work, it's broken, too slow, Could you help me?", vocab: "быт и техника", scene: "Объяснить проблему и попросить помощи" },
  { id: "6.4", week: 6, theme: "Мнения и сравнение", title: "Финальный экзамен", grammar: "всё за 6 блоков", vocab: "общий повтор", scene: "Большой экзамен + разбор ошибок и план на осень" }
];

const BY_ID = new Map(LESSONS.map((l) => [l.id, l]));

export function lessonById(id) {
  return BY_ID.get(id) || null;
}

export function lessonIndex(id) {
  return LESSONS.findIndex((l) => l.id === id);
}

export function blockLessons(week) {
  return LESSONS.filter((l) => l.week === week);
}

export function blockTheme(week) {
  const first = LESSONS.find((l) => l.week === week);
  return first ? first.theme : "";
}

export const BLOCKS = [1, 2, 3, 4, 5, 6];
