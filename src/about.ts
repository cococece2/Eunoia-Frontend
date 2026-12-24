// The words on the About and Privacy pages. Edit them here, then commit and push.
// IMPORTANT: have a trusted adult or a legal/safeguarding professional read the privacy text before you rely on it.

export const ABOUT = {
  title: 'About Eunora',
  paragraphs: [
    'Eunora (Still Sailing) is a free, gentle space for teens who are navigating an eating disorder, and for the people who love them.',
    'It started because recovery can feel very lonely. Here you can read letters from people who have been through it, find a crew who understands, and take small daily steps that move your little boat toward a place you chose.',
    'Eunora is not therapy and not medical care. It cannot diagnose anything or replace a doctor, a counselor or a helpline. If you are in danger, please use the Get help now button.',
  ],
  team: 'Eunora is made by a small team of students and volunteers. Every letter and crew is looked after by a real person.',
  funding: 'Eunora is free to use and has no ads. It is supported by donations and by the time of the people who build it.',
}

export const PRIVACY = {
  title: 'Privacy',
  intro: 'Plain words about what Eunora keeps. This page is a draft written by the site\'s makers, not legal advice.',
  items: [
    ['What we keep about you', 'Your sailor name, a scrambled (hashed) version of your password and recovery code, your XP, quests, streak, avatar and cabin, your chosen destination, and which crews you joined. We do not ask for your real name, email address, age or location.'],
    ['What you write', 'Chat messages are shown to people in that crew under your sailor name. Letters are read by a person first and, if approved, shown to everyone under your sailor name. Mood check-ins are private: only you can see your own, and the makers only ever see anonymous totals. Anonymous comments carry no name or account.'],
    ['Safety checks', 'To keep the community safe, messages and letters are checked automatically for signs of self-harm and for numbers about weight or food, and flagged ones are read by a person. People can report messages. The makers can mute or ban someone who breaks the crew rules.'],
    ['Visitor counting', 'We count how many different people visit using a random number stored in your browser. It is not linked to who you are and is used once per day.'],
    ['Translations', 'When you ask to translate a letter or a chat message, that text is sent to a free translation service (MyMemory) so it can be translated. Do not translate anything you want to keep fully private.'],
    ['Who can see it', 'The people who run Eunora can see letters, chat messages and anonymous comments, because they have to look after the community. We do not sell or share your information.'],
    ['Deleting your data', 'You can ask for your account to be deleted at any time through the comment box or by contacting the makers. Deleting your account removes your profile, progress, mood check-ins and chat messages.'],
  ] as [string, string][],
}
