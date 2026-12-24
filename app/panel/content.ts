/** Words on the page that are not stars. */

export const CONTACT = {
  email: 'dev@cyrusmcc.com',
  twitter: 'icdteas',
} as const;

/** Free, confidential support lines by country, for anyone reading or writing something heavy. */
export const SUPPORT_URL = 'https://findahelpline.com';

export const WELCOME =
  "Hey now space cowboy, you don't look like you're from around these parts. Welcome to Strboard, an intergalactic hub where travelers from all over the known universe come together to share passing thoughts and concerns with each other. Click a star to read a message, or click the \"New Star\" button to create one of your own!";

export const COMPOSE_PLACEHOLDER = "Your energy radiates like a bright star, let's share that with the galaxy!";
export const SENT = "Hey, looks like we've got a new star floating around out there!";
export const REPORTED = "We've got star inspectors on the case!";
export const REPORT_PLACEHOLDER = "What's wrong with this star?";

export interface Article {
  id: string;
  title: string;
  date: string;
  body: string[];
}

export const ARTICLES: Article[] = [
  {
    id: 'back',
    title: 'Strboard is back!',
    date: 'December 2026',
    body: [
      'Strboard first went up in 2022, and travelers left more than eight hundred stars before the lights went out. It has been rebuilt from the ground up, and every one of those original stars is back in the sky where it belongs.',
      "New since last time: stars that answer each other now form constellations, a shooting star crosses every sky whenever somebody sends one, and any star can be shared with a link. Nothing about you is collected, same as always. Found a bug or have an idea? Send an email or a message, links below.",
    ],
  },
  {
    id: 'v1',
    title: 'Strboard.io V1.0 is live!',
    date: 'August 2022',
    body: [
      'Strboard is live! This is the first version of the Strboard.io platform. This website was a small project I undertook to learn some new technologies and to get some experience with the deployment process. Given Strboard has just been launched, there may be some bugs. If you happen to run across any issues or have suggestions, feel free to send me an email or message me on twitter. Thanks for checking it out!',
    ],
  },
];
