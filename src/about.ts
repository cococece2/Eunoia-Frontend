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
    ['Ages', 'Eunora is only for people aged 13 and older. If we find out that someone younger has an account, we delete it. If you are a parent or guardian and think your child under 13 has an account, please contact the makers and we will delete it.'],
    ['What we keep about you', 'Your sailor name, a scrambled (hashed) version of your password and recovery code, your XP, quests, streak, avatar and cabin, your chosen destination, and which crews you joined. We do not ask for your real name, email address or location. When you join we ask for your birth month and year only to check that you are 13 or older. We do not save it.'],
    ['What you write', 'Chat messages are shown to people in that crew under your sailor name. Letters are read by a person first and, if approved, shown to everyone under your sailor name. Anonymous comments carry no name or account.'],
    ['Safety checks', 'To keep the community safe, messages and letters are checked automatically for signs of self-harm and for numbers about weight or food, and flagged ones are read by a person. People can report messages. The makers can mute or ban someone who breaks the crew rules.'],
    ['Visitor counting', 'We count how many different people visit using a random number stored in your browser. It is not linked to who you are and is used once per day.'],
    ['Translations', 'When you ask to translate a letter or a chat message, that text is sent to a free translation service (MyMemory) so it can be translated. Do not translate anything you want to keep fully private.'],
    ['Who can see it', 'The people who run Eunora can see letters, chat messages and anonymous comments, because they have to look after the community. We do not sell or share your information.'],
    ['Deleting your data', 'You can delete your account yourself at any time in My account (under your name at the top). Parents or guardians can ask the makers to delete a child\'s account through the contact address in the footer. Deleting your account removes your profile, progress, letters and chat messages.'],
  ] as [string, string][],
}

export const TERMS = {
  title: 'Terms of use',
  intro: 'Plain words about using Eunora. This is a draft written by the site\'s makers, not legal advice. By making an account you agree to these terms.',
  items: [
    ['Who can use Eunora', 'You must be 13 or older. If you are younger, please do not make an account. We delete accounts we find belong to someone under 13.'],
    ['What Eunora is, and is not', 'Eunora is a peer-support community. It is not therapy, medical care, or an emergency service, and nothing here is medical advice. If you are in danger or thinking about hurting yourself, please use the Get help now button, call your local emergency number, or tell a trusted adult.'],
    ['How we look after the community', 'We moderate. Letters are read by a person before they are shown, messages are checked automatically for warning signs, people can report messages, and the makers can hide content or mute and remove accounts. We try hard to keep Eunora a kind and safe place, but we cannot promise that every message is reviewed in time or that nothing harmful will ever appear. Please use the report button and look after yourself.'],
    ['Your part', 'Follow the crew rules. You are responsible for what you write. Do not share anyone else\'s private information, and do not pretend to be someone else.'],
    ['Your words', 'You keep ownership of what you write. By posting a letter or chat message you let Eunora show it to other people on the site under your sailor name, and translate it when someone asks. You can delete your account at any time and your words go with it.'],
    ['Removing content and accounts', 'We can hide or remove content, and mute, ban or delete accounts, if the crew rules are broken or to keep people safe. If we believe someone is in immediate danger, we may share what is needed with people who can help.'],
    ['No guarantees', 'Eunora is a free service run by volunteers. It is provided as it is, and it may change or stop. To the extent the law allows, the makers are not responsible for losses that come from using it.'],
    ['Changes', 'We may update these terms. If they change in an important way we will say so on the site.'],
  ] as [string, string][],
}

export const RULES = {
  title: 'Crew rules',
  intro: 'Eunora is a place to feel less alone. These rules keep it gentle. You agree to them before your first chat message or letter.',
  items: [
    ['No numbers about weight or food', 'Please do not share weights, goal weights, calories, measurements, sizes, or how much or how little you ate or exercised. Numbers can be a trigger for others, even if they are not for you.'],
    ['No tips or tricks', 'Do not share ways to restrict, purge, hide eating, avoid meals, burn off food, or lose weight. Do not ask others for them.'],
    ['Do not push anyone toward harm', 'Never encourage someone to eat less, skip a meal, compare bodies, or "do better" at their eating disorder. No praise for being thin or for restricting. No shaming of any body, including your own.'],
    ['Be kind', 'No bullying, teasing, hate, or pressure. Disagree gently. You do not have to reply to anyone, and you can leave a crew any time.'],
    ['Keep each other private', 'Do not share real names, school names, addresses, phone numbers, social media, or photos, yours or anyone\'s. Do not ask others for theirs.'],
    ['If you are in danger', 'Eunora is not an emergency service. If you or someone else may be in danger, use the Get help now button, call your local emergency number, or tell an adult you trust.'],
    ['Our promise', 'We read what is reported. We will hide or remove anything that looks dangerous, and we will mute or remove people who break these rules. If we believe someone is in immediate danger, we may share what is needed with people who can help.'],
  ] as [string, string][],
}
