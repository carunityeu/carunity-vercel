// Title and description of the site per language: used at build time (vite.config.js writes
// dist/<lang>.html with these in <head>, so search engines and link previews see them without JS)
// and in the browser when the language is switched (components/LangLinks.jsx). Plain module, no imports.
export const SITE_ORIGIN = 'https://carunity.eu';
export const SEO_LANGS = ['et', 'ru', 'en', 'lv', 'lt'];
export const OG_LOCALE = { et: 'et_EE', ru: 'ru_RU', en: 'en_US', lv: 'lv_LV', lt: 'lt_LT' };

export const SEO_TEXTS = {
  en: {
    title: 'CarUnity — Buy and sell cars in Estonia, Latvia and Lithuania',
    description: 'Buy and sell cars in Estonia, Latvia and Lithuania. Listings from private sellers and dealerships, fair-price ratings and prices by country.',
  },
  ru: {
    title: 'CarUnity — покупка и продажа автомобилей в Эстонии, Латвии и Литве',
    description: 'Покупка и продажа автомобилей в Эстонии, Латвии и Литве. Объявления частников и автосалонов, оценка цены и цены по странам.',
  },
  et: {
    title: 'CarUnity — autode ost ja müük Eestis, Lätis ja Leedus',
    description: 'Autode ost ja müük Eestis, Lätis ja Leedus. Eraisikute ja autosalongide kuulutused, hinnahinnang ja hinnad riigiti.',
  },
  lv: {
    title: 'CarUnity — auto pirkšana un pārdošana Igaunijā, Latvijā un Lietuvā',
    description: 'Auto pirkšana un pārdošana Igaunijā, Latvijā un Lietuvā. Privātpersonu un autosalonu sludinājumi, cenas novērtējums un cenas pa valstīm.',
  },
  lt: {
    title: 'CarUnity — automobilių pirkimas ir pardavimas Estijoje, Latvijoje ir Lietuvoje',
    description: 'Automobilių pirkimas ir pardavimas Estijoje, Latvijoje ir Lietuvoje. Privačių pardavėjų ir salonų skelbimai, kainos įvertinimas ir kainos pagal šalį.',
  },
};
