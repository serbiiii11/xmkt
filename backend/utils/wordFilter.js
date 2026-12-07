let filterInstance = null;

// Comprehensive Tagalog bad words list
const TAGALOG_BAD_WORDS = [
  // Profanity
  'puta', 'putang', 'ina', 'gago', 'hayop', 'tanga', 'bobo', 'amputa',
  'piste', 'putangina', 'punyeta', 'hudas', 'suka', 'tae', 'taena',
  'gunggong', 'hayop', 'kuntol', 'kupal', 'lintik', 'lintek',
  'tang ina', 'tangina', 'inutog', 'pakawala', 'tarantado', 'ulol',
  'walang hiya', 'wampiriso', 'bestia', 'bastos', 'malaswa',
  'bangi', 'bugok', 'kantot', 'putahe', 'kabit', 'seks', 'suso',
  'layasan', 'libog', 'libog na', 'puserang puwet', 'puking',
  'inang', 'anak ng puta', 'puking ina', 'balasubas',
  'balimbing', 'balisiksik', 'amputa', 'piste', 'yawa',
  'giatay', 'animal', 'basura', 'bayag', 'bayot'
];
// Comprehensive English bad words list (extends default bad-words package)
const ENGLISH_BAD_WORDS = [
  'damn', 'damned', 'dammit', 'crap', 'crappy', 'sucks', 'suck',
  'bitch', 'bitches', 'bitching', 'bitchy', 'bitched', 'bastard',
  'bastards', 'asshole', 'assholes', 'dumbass', 'dickhead', 'cunt',
  'cunts', 'whore', 'whores', 'slut', 'sluts', 'retard', 'retards',
  'nigger', 'nigga', 'spic', 'faggot', 'fucking', 'dyke', 'tranny',
  'homo', 'jackass', 'prick', 'cock', 'pussy', 'asshat', 'butthead',
  'fatass', 'fuckin', 'dumbshit', 'bullshit', 'chickenshit',
  'horseshit', 'dipshit', 'fuckface', 'assface', 'wanker', 'pissed',
  'pissing', 'crotch', 'douche', 'douchebag', 'turd', 'fucking shit',
  'biatch', 'biotch', 'biznatch', 'boobie', 'boobies',
  'booby', 'booty'
];

const createFilter = async () => {
  try {
    const BadWordsModule = await import('bad-words');
    const BadWords = BadWordsModule.default || BadWordsModule.Filter || BadWordsModule;
    
    const filter = new BadWords();

    // Combine all bad words lists
    const allBadWords = [
      ...TAGALOG_BAD_WORDS,
      ...ENGLISH_BAD_WORDS
    ];
    
    if (allBadWords.length > 0) {
      filter.addWords(...allBadWords);
    }

    // Custom placeholder - replaces with asterisks
    filter.replaceRegex = /[A-Za-z0-9가-힣]/g;
    filter.placeholder = '*';

    return filter;
  } catch (error) {
    console.error('Error creating bad words filter:', error);
    throw error;
  }
}

const filterBadWords = async (text) => {
  if (!text) return text;
  
  try {
    if (!filterInstance) {
      filterInstance = await createFilter();
    }
    return filterInstance.clean(text);
  } catch (error) {
    console.error('Error filtering bad words:', error);
    return text;
  }
}

module.exports = filterBadWords;